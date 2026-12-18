const express = require('express');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const Resume = require('../models/Resume');
const { signToken, resolveUser } = require('../middleware/auth');
const { isServerless } = require('../config/db');

const router = express.Router();

async function ensureResumeSummarySynced(user) {
  if (user.resume?.activeResumeId && user.resume?.rawText) return user;
  const latestResume = await Resume.findOne({ user: user._id }).sort({ isActive: -1, updatedAt: -1 });
  if (latestResume) {
    user.resume = {
      activeResumeId: latestResume._id,
      fileName: latestResume.fileName,
      mimeType: latestResume.mimeType,
      fileSize: latestResume.fileSize,
      uploadedAt: latestResume.updatedAt || latestResume.createdAt,
      rawText: latestResume.rawText,
      parsedSkills: latestResume.parsedSkills || [],
      parsedHighlights: latestResume.parsedHighlights || [],
      yearsEstimate: latestResume.yearsEstimate || 0
    };
    await user.save();
  }
  return user;
}

function buildInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'LI'
  );
}

function sanitizeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.passwordHash;
  return obj;
}

async function getUserCounts(user) {
  const now = new Date();
  const endingWindow = new Date(now.getTime() + 72 * 60 * 60 * 1000);

  const [apps, starredJobs, unreadNotifications] = await Promise.all([
    Application.find({ user: user._id }).select('job status'),
    Job.find({ _id: { $in: user.starredJobIds || [] } }).select('_id deadline'),
    Notification.countDocuments({ user: user._id, read: false })
  ]);

  const submittedJobIds = new Set(
    apps.filter((a) => a.status !== 'incomplete').map((a) => String(a.job))
  );
  const activeCount = apps.filter((a) => a.status !== 'incomplete').length;
  const incompleteCount = apps.filter((a) => a.status === 'incomplete').length;
  const starredEndingCount = starredJobs.filter(
    (j) =>
      !submittedJobIds.has(String(j._id)) &&
      new Date(j.deadline) > now &&
      new Date(j.deadline) <= endingWindow
  ).length;

  return {
    activeCount,
    incompleteCount,
    starredEndingCount,
    starredCount: (user.starredJobIds || []).length,
    unreadNotifications
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, headline, location, skills } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and password (6+ chars) are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'LI';

    const parsedInitialSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      headline: headline?.trim() || 'Software Engineer',
      location: location?.trim() || 'Remote',
      avatarInitials: initials,
      skills: parsedInitialSkills,
      experiences: [],
      education: [],
      resume: {
        fileName: '',
        uploadedAt: null,
        rawText: '',
        parsedSkills: [],
        parsedHighlights: [],
        yearsEstimate: 0
      }
    });

    await Notification.create({
      user: user._id,
      type: 'ai_match',
      title: 'Complete your Resume & Experience profile',
      message: 'Upload your resume or add LinkedIn experiences to unlock personalized AI Shortlist & Placement scores.',
      link: '/jobs/resume',
      read: false
    });

    const token = signToken(user._id);
    const counts = await getUserCounts(user);
    res.status(201).json({ token, user: sanitizeUser(user), counts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/config', (_req, res) => {
  const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  res.json({
    googleEnabled: Boolean(googleClientId),
    googleClientId,
    sseSupported: !isServerless
  });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.passwordHash) {
      return res.status(400).json({
        message: 'This account uses Google Sign-In. Please click Continue with Google.'
      });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    await ensureResumeSummarySynced(user);
    const token = signToken(user._id);
    const counts = await getUserCounts(user);
    res.json({ token, user: sanitizeUser(user), counts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/google', async (req, res) => {
  try {
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!googleClientId) {
      return res.status(503).json({
        message: 'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID to server/.env.'
      });
    }

    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Google ID token credential is required' });
    }

    const oauthClient = new OAuth2Client(googleClientId);
    const ticket = await oauthClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email || payload.email_verified === false) {
      return res.status(401).json({ message: 'Google account email could not be verified' });
    }

    const email = payload.email.toLowerCase().trim();
    const googleId = payload.sub;
    const name = payload.name || email.split('@')[0];
    const picture = payload.picture || '';

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (user) {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (picture && !user.avatarUrl) {
        user.avatarUrl = picture;
        dirty = true;
      }
      if (dirty) await user.save();
      await ensureResumeSummarySynced(user);
    } else {
      user = await User.create({
        name,
        email,
        authProvider: 'google',
        googleId,
        avatarUrl: picture,
        avatarInitials: buildInitials(name),
        headline: 'Software Engineer',
        location: 'Remote',
        skills: [],
        experiences: [],
        education: [],
        resume: {
          fileName: '',
          uploadedAt: null,
          rawText: '',
          parsedSkills: [],
          parsedHighlights: [],
          yearsEstimate: 0
        }
      });

      await Notification.create({
        user: user._id,
        type: 'ai_match',
        title: 'Complete your Resume & Experience profile',
        message: 'Upload your resume or add LinkedIn experiences to unlock personalized AI Shortlist & Placement scores.',
        link: '/jobs/resume',
        read: false
      });
    }

    const token = signToken(user._id);
    const counts = await getUserCounts(user);
    res.json({ token, user: sanitizeUser(user), counts });
  } catch (err) {
    res.status(401).json({ message: err.message || 'Google token verification failed' });
  }
});

router.get('/me', resolveUser, async (req, res) => {
  try {
    await ensureResumeSummarySynced(req.user);
    const counts = await getUserCounts(req.user);
    res.json({ user: sanitizeUser(req.user), counts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
module.exports.getUserCounts = getUserCounts;
