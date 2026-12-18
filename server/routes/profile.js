const express = require('express');
const multer = require('multer');
const Resume = require('../models/Resume');
const { resolveUser } = require('../middleware/auth');
const { extractTextFromFile, analyzeResumeText } = require('../services/resumeParser');
const { computeTotalExperienceYears } = require('../services/aiRecommendationEngine');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }
});

async function syncUserResumeSummary(user, resumeDoc, mergeSkills = true) {
  if (!resumeDoc) {
    user.resume = {
      activeResumeId: null,
      fileName: '',
      mimeType: '',
      fileSize: 0,
      uploadedAt: null,
      rawText: '',
      parsedSkills: [],
      parsedHighlights: [],
      yearsEstimate: 0
    };
  } else {
    user.resume = {
      activeResumeId: resumeDoc._id,
      fileName: resumeDoc.fileName,
      mimeType: resumeDoc.mimeType,
      fileSize: resumeDoc.fileSize,
      uploadedAt: resumeDoc.updatedAt || resumeDoc.createdAt || new Date(),
      rawText: resumeDoc.rawText,
      parsedSkills: resumeDoc.parsedSkills || [],
      parsedHighlights: resumeDoc.parsedHighlights || [],
      yearsEstimate: resumeDoc.yearsEstimate || 0
    };

    if (mergeSkills) {
      const merged = new Set([...(user.skills || []), ...(resumeDoc.parsedSkills || [])]);
      user.skills = Array.from(merged);
    }
  }
  await user.save();
}

async function listUserResumes(userId) {
  return Resume.find({ user: userId }).sort({ isActive: -1, updatedAt: -1 });
}

router.get('/', resolveUser, async (req, res) => {
  const resumes = await listUserResumes(req.user._id);
  if ((!req.user.resume?.rawText || !req.user.resume?.activeResumeId) && resumes.length > 0) {
    const active = resumes.find((r) => r.isActive) || resumes[0];
    await syncUserResumeSummary(req.user, active, false);
  }
  const userObj = req.user.toObject();
  delete userObj.passwordHash;
  res.json({
    user: userObj,
    resumes,
    totalExperienceYears: computeTotalExperienceYears(req.user)
  });
});

router.put('/', resolveUser, async (req, res) => {
  try {
    const allowed = ['name', 'headline', 'location', 'about', 'openToWork', 'skills', 'certifications', 'jobPreferences'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'jobPreferences') {
          req.user.jobPreferences = {
            ...(req.user.jobPreferences?.toObject ? req.user.jobPreferences.toObject() : req.user.jobPreferences),
            ...req.body.jobPreferences
          };
        } else if (field === 'skills') {
          const rawList = Array.isArray(req.body.skills)
            ? req.body.skills
            : typeof req.body.skills === 'string'
              ? req.body.skills.split(/[,;\n]+/)
              : [];
          const seen = new Set();
          const deduped = [];
          for (const item of rawList) {
            const cleaned = String(item).trim();
            if (!cleaned) continue;
            const key = cleaned.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              deduped.push(cleaned);
            }
          }
          req.user.skills = deduped;
        } else {
          req.user[field] = req.body[field];
        }
      }
    }
    await req.user.save();
    const userObj = req.user.toObject();
    delete userObj.passwordHash;
    res.json({
      user: userObj,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/experiences', resolveUser, async (req, res) => {
  try {
    const { title, company, location, employmentType, startDate, endDate, current, description, skillsUsed } = req.body;
    if (!title || !company || !startDate) {
      return res.status(400).json({ message: 'Title, company, and startDate are required' });
    }
    req.user.experiences.unshift({
      title,
      company,
      location: location || '',
      employmentType: employmentType || 'Full-time',
      startDate,
      endDate: current ? 'Present' : endDate || 'Present',
      current: Boolean(current),
      description: description || '',
      skillsUsed: Array.isArray(skillsUsed) ? skillsUsed : []
    });
    await req.user.save();
    res.status(201).json({
      experiences: req.user.experiences,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/experiences/:expId', resolveUser, async (req, res) => {
  try {
    const exp = req.user.experiences.id(req.params.expId);
    if (!exp) return res.status(404).json({ message: 'Experience not found' });
    Object.assign(exp, req.body);
    if (req.body.current) exp.endDate = 'Present';
    await req.user.save();
    res.json({
      experiences: req.user.experiences,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/experiences/:expId', resolveUser, async (req, res) => {
  try {
    req.user.experiences.pull({ _id: req.params.expId });
    await req.user.save();
    res.json({
      experiences: req.user.experiences,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/education', resolveUser, async (req, res) => {
  try {
    const { school, degree, field, startYear, endYear } = req.body;
    if (!school || !degree) {
      return res.status(400).json({ message: 'School and degree are required' });
    }
    req.user.education.push({ school, degree, field, startYear, endYear });
    await req.user.save();
    res.status(201).json({ education: req.user.education });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/education/:eduId', resolveUser, async (req, res) => {
  try {
    req.user.education.pull({ _id: req.params.eduId });
    await req.user.save();
    res.json({ education: req.user.education });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/resumes', resolveUser, async (req, res) => {
  try {
    const resumes = await listUserResumes(req.user._id);
    res.json({ resumes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/resume/upload', resolveUser, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a PDF, DOCX, or TXT resume file' });
    }
    const rawText = await extractTextFromFile(req.file);
    const analyzed = analyzeResumeText(rawText);

    await Resume.updateMany({ user: req.user._id, isActive: true }, { $set: { isActive: false } });

    const resumeDoc = await Resume.create({
      user: req.user._id,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype || 'application/octet-stream',
      fileSize: req.file.size || req.file.buffer.length,
      fileData: req.file.buffer,
      rawText: analyzed.rawText || `Uploaded file: ${req.file.originalname}`,
      parsedSkills: analyzed.parsedSkills,
      parsedHighlights: analyzed.parsedHighlights,
      yearsEstimate: analyzed.yearsEstimate,
      source: 'upload',
      isActive: true
    });

    await syncUserResumeSummary(req.user, resumeDoc, req.body.mergeSkills !== 'false');

    const userObj = req.user.toObject();
    delete userObj.passwordHash;
    const resumes = await listUserResumes(req.user._id);
    res.status(201).json({
      message: 'Resume file saved to MongoDB and AI matching profile updated',
      user: userObj,
      resume: resumeDoc.toObject({ transform: (_doc, ret) => { delete ret.fileData; return ret; } }),
      resumes,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/resume/text', resolveUser, async (req, res) => {
  try {
    const { rawText, fileName, mergeSkills } = req.body;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return res.status(400).json({ message: 'Resume text cannot be empty' });
    }
    const analyzed = analyzeResumeText(rawText);
    const textBuffer = Buffer.from(analyzed.rawText, 'utf8');
    const resolvedName =
      fileName ||
      (req.user.resume?.fileName && req.user.resume.fileName.endsWith('.txt')
        ? req.user.resume.fileName
        : `${(req.user.name || 'Candidate').replace(/\s+/g, '_')}_Resume.txt`);

    const existingEditorDoc = req.user.resume?.activeResumeId
      ? await Resume.findOne({
          _id: req.user.resume.activeResumeId,
          user: req.user._id,
          source: 'editor'
        })
      : null;

    let resumeDoc;
    if (existingEditorDoc) {
      existingEditorDoc.fileName = fileName || existingEditorDoc.fileName || resolvedName;
      existingEditorDoc.mimeType = 'text/plain; charset=utf-8';
      existingEditorDoc.fileSize = textBuffer.length;
      existingEditorDoc.fileData = textBuffer;
      existingEditorDoc.rawText = analyzed.rawText;
      existingEditorDoc.parsedSkills = analyzed.parsedSkills;
      existingEditorDoc.parsedHighlights = analyzed.parsedHighlights;
      existingEditorDoc.yearsEstimate = analyzed.yearsEstimate;
      existingEditorDoc.isActive = true;
      resumeDoc = await existingEditorDoc.save();
    } else {
      await Resume.updateMany({ user: req.user._id, isActive: true }, { $set: { isActive: false } });
      resumeDoc = await Resume.create({
        user: req.user._id,
        fileName: resolvedName,
        mimeType: 'text/plain; charset=utf-8',
        fileSize: textBuffer.length,
        fileData: textBuffer,
        rawText: analyzed.rawText,
        parsedSkills: analyzed.parsedSkills,
        parsedHighlights: analyzed.parsedHighlights,
        yearsEstimate: analyzed.yearsEstimate,
        source: 'editor',
        isActive: true
      });
    }

    await syncUserResumeSummary(req.user, resumeDoc, mergeSkills !== false);

    const userObj = req.user.toObject();
    delete userObj.passwordHash;
    const resumes = await listUserResumes(req.user._id);
    res.json({
      message: 'Resume saved to MongoDB and AI recommendations refreshed',
      user: userObj,
      resumes,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/resumes/:resumeId/activate', resolveUser, async (req, res) => {
  try {
    const target = await Resume.findOne({ _id: req.params.resumeId, user: req.user._id });
    if (!target) return res.status(404).json({ message: 'Saved resume not found' });

    await Resume.updateMany({ user: req.user._id, isActive: true }, { $set: { isActive: false } });
    target.isActive = true;
    await target.save();

    await syncUserResumeSummary(req.user, target, true);
    const userObj = req.user.toObject();
    delete userObj.passwordHash;
    const resumes = await listUserResumes(req.user._id);
    res.json({
      message: `Activated ${target.fileName}`,
      user: userObj,
      resumes,
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/resume/download/:resumeId?', resolveUser, async (req, res) => {
  try {
    const query = req.params.resumeId
      ? { _id: req.params.resumeId, user: req.user._id }
      : { user: req.user._id, isActive: true };
    const doc = await Resume.findOne(query).select('+fileData');
    if (!doc) return res.status(404).json({ message: 'Saved resume not found in MongoDB' });

    const buffer = doc.fileData || Buffer.from(doc.rawText || '', 'utf8');
    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(doc.fileName || 'resume.txt')}"`
    );
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/resumes/:resumeId', resolveUser, async (req, res) => {
  try {
    const target = await Resume.findOneAndDelete({ _id: req.params.resumeId, user: req.user._id });
    if (!target) return res.status(404).json({ message: 'Saved resume not found' });

    const remaining = await listUserResumes(req.user._id);
    if (target.isActive) {
      const nextActive = remaining[0] || null;
      if (nextActive) {
        nextActive.isActive = true;
        await nextActive.save();
      }
      await syncUserResumeSummary(req.user, nextActive, false);
    }

    const userObj = req.user.toObject();
    delete userObj.passwordHash;
    res.json({
      user: userObj,
      resumes: await listUserResumes(req.user._id),
      totalExperienceYears: computeTotalExperienceYears(req.user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
