const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { resolveUser } = require('../middleware/auth');
const { isServerless } = require('../config/db');
const { evaluateCandidateJobFit, computeTotalExperienceYears } = require('../services/aiRecommendationEngine');
const { addClient, sendEventToUser } = require('../services/sseManager');

const router = express.Router();

const STAGE_SEQUENCE = [
  {
    status: 'applied',
    label: 'Application Submitted',
    actor: 'Candidate Portal',
    activity: 'Submitted and synced with employer ATS'
  },
  {
    status: 'screening',
    label: 'ATS & Resume Screened',
    actor: 'Talent AI Screen',
    activity: 'Resume keywords & stack matched above threshold'
  },
  {
    status: 'recruiter_review',
    label: 'Recruiter Reviewed Profile',
    actor: 'Hiring Team',
    activity: 'Recruiter opened your LinkedIn profile and resume'
  },
  {
    status: 'shortlisted',
    label: 'Shortlisted for Hiring Manager',
    actor: 'Engineering Lead',
    activity: 'You are in the top shortlisted candidates!'
  },
  {
    status: 'interview',
    label: 'Interview Stage',
    actor: 'Interview Coordinator',
    activity: 'Technical interview round unlocked — check availability'
  },
  {
    status: 'offer',
    label: 'Offer Extended',
    actor: 'Compensation Team',
    activity: 'Final offer package prepared for review'
  }
];

function buildAutofilledAnswers(user, job, existingAnswers = {}) {
  const answers = { ...existingAnswers };
  const years = computeTotalExperienceYears(user);
  const prefs = user.jobPreferences || {};
  const topSkills = (user.skills || []).slice(0, 4).join(', ');
  const recentRole = user.experiences?.[0]
    ? `${user.experiences[0].title} at ${user.experiences[0].company}`
    : user.headline;

  const autoFilledKeys = [];

  for (const q of job.applicationQuestions || []) {
    const existingVal = answers[q.id];
    if (existingVal !== undefined && existingVal !== null && String(existingVal).trim() !== '') {
      continue;
    }

    let filled = '';
    switch (q.autofillKey) {
      case 'yearsExperience':
        filled = `${years} years`;
        break;
      case 'workAuthorization':
        filled = prefs.workAuthorization || 'Authorized to work without sponsorship';
        break;
      case 'noticePeriod':
        filled = prefs.noticePeriod || '30 days';
        break;
      case 'expectedSalary': {
        const minL = prefs.minSalary ? Math.round(prefs.minSalary / 100000) : 16;
        filled = `₹${minL}L – ₹${minL + 6}L / yr (flexible for total comp)`;
        break;
      }
      case 'portfolioUrl':
        filled = prefs.portfolioUrl || 'https://github.com/candidate-dev';
        break;
      case 'phone':
        filled = prefs.phone || '+91 98765 43210';
        break;
      case 'primaryStackSummary':
        filled = `${years}+ yrs hands-on with ${topSkills || 'MERN stack'}, most recently as ${recentRole}`;
        break;
      default:
        if (q.type === 'boolean') filled = 'Yes';
        else if (q.type === 'select' && q.options?.length) filled = q.options[0];
        else filled = `Verified via LinkedIn profile (${recentRole})`;
    }

    answers[q.id] = filled;
    autoFilledKeys.push({ id: q.id, label: q.label, value: filled });
  }

  return { answers, autoFilledKeys };
}

// Live SSE stream for instant status pipeline updates
router.get('/stream', resolveUser, (req, res) => {
  if (isServerless) {
    return res.status(204).end();
  }
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, userId: String(req.user._id) })}\n\n`);
  addClient(req.user._id, res);

  const heartbeat = setInterval(() => {
    try {
      res.write(`event: ping\ndata: ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  res.on('close', () => clearInterval(heartbeat));
});

// Unified Applications Hub payload: Active Live Status, Incomplete Drafts, Starred Ending Soon
router.get('/hub', resolveUser, async (req, res) => {
  try {
    const now = new Date();
    const endingCutoff = new Date(now.getTime() + 96 * 60 * 60 * 1000); // next 4 days

    const [applications, starredJobs] = await Promise.all([
      Application.find({ user: req.user._id }).populate('job').sort({ lastActivityAt: -1 }),
      Job.find({ _id: { $in: req.user.starredJobIds || [] } }).sort({ deadline: 1 })
    ]);

    const starredSet = new Set((req.user.starredJobIds || []).map(String));

    const active = [];
    const incomplete = [];
    const appByJobId = new Map();

    for (const appDoc of applications) {
      if (!appDoc.job) continue;
      appByJobId.set(String(appDoc.job._id), appDoc);

      const ai = evaluateCandidateJobFit(req.user, appDoc.job);
      const obj = appDoc.toObject();
      obj.aiEvaluation = ai;
      obj.isStarred = starredSet.has(String(appDoc.job._id));

      if (appDoc.status === 'incomplete') {
        const preview = buildAutofilledAnswers(req.user, appDoc.job, appDoc.draftAnswers || {});
        obj.autofillPreview = preview.autoFilledKeys;
        obj.hoursRemaining = Math.max(
          0,
          Math.round((new Date(appDoc.job.deadline).getTime() - now.getTime()) / (1000 * 60 * 60))
        );
        incomplete.push(obj);
      } else {
        active.push(obj);
      }
    }

    // Starred jobs with upcoming deadlines that have NOT been submitted yet
    const starredEndingSoon = [];
    for (const jobDoc of starredJobs) {
      const existingApp = appByJobId.get(String(jobDoc._id));
      if (existingApp && existingApp.status !== 'incomplete') {
        continue; // Already submitted
      }
      const deadlineDate = new Date(jobDoc.deadline);
      if (deadlineDate > now && deadlineDate <= endingCutoff) {
        const jobObj = jobDoc.toObject();
        const ai = evaluateCandidateJobFit(req.user, jobObj);
        const preview = buildAutofilledAnswers(
          req.user,
          jobObj,
          existingApp?.draftAnswers || {}
        );
        const hoursRemaining = Math.max(
          0,
          Math.round((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60))
        );
        const minutesRemaining = Math.max(
          0,
          Math.round((deadlineDate.getTime() - now.getTime()) / (1000 * 60))
        );

        starredEndingSoon.push({
          job: jobObj,
          aiEvaluation: ai,
          hoursRemaining,
          minutesRemaining,
          existingDraft: existingApp
            ? {
                _id: existingApp._id,
                completionPercent: existingApp.completionPercent,
                missingFields: existingApp.missingFields
              }
            : null,
          autofillPreview: preview.autoFilledKeys
        });
      }
    }

    const shortlistedOrBetter = active.filter((a) =>
      ['shortlisted', 'interview', 'offer'].includes(a.status)
    ).length;

    const avgShortlistFit =
      active.length > 0
        ? Math.round(
            active.reduce((sum, a) => sum + (a.aiEvaluation?.shortlistScore || 75), 0) / active.length
          )
        : 0;

    res.json({
      active,
      incomplete,
      starredEndingSoon,
      stats: {
        activeCount: active.length,
        shortlistedOrBetter,
        incompleteCount: incomplete.length,
        starredEndingCount: starredEndingSoon.length,
        avgShortlistFit
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save or update an incomplete application draft
router.post('/:jobId/draft', resolveUser, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const existing = await Application.findOne({ user: req.user._id, job: job._id });
    if (existing && existing.status !== 'incomplete') {
      return res.status(400).json({ message: 'Application already submitted for this job' });
    }

    const { draftAnswers = {}, coverNote = '', currentStep = 1 } = req.body;
    const totalQuestions = Math.max(1, (job.applicationQuestions || []).length);
    const missingFields = (job.applicationQuestions || [])
      .filter((q) => {
        const val = draftAnswers[q.id];
        return q.required && (val === undefined || val === null || String(val).trim() === '');
      })
      .map((q) => q.label);

    const answeredCount = totalQuestions - missingFields.length;
    const completionPercent = Math.min(
      90,
      Math.max(30, Math.round(35 + (answeredCount / totalQuestions) * 55))
    );

    const ai = evaluateCandidateJobFit(req.user, job);

    const app = await Application.findOneAndUpdate(
      { user: req.user._id, job: job._id },
      {
        $set: {
          status: 'incomplete',
          completionPercent,
          currentStep,
          totalSteps: 3,
          draftAnswers,
          missingFields: missingFields.length > 0 ? missingFields : ['Final confirmation & submit'],
          resumeUsed: req.user.resume?.fileName || 'Resume_2026.pdf',
          coverNote,
          submittedVia: 'draft',
          lastActivityAt: new Date(),
          liveActivityText: `Draft saved (${completionPercent}% complete) — Finish in 1 click`,
          aiSnapshot: {
            shortlistScore: ai.shortlistScore,
            placementScore: ai.placementScore
          }
        },
        $setOnInsert: {
          statusHistory: [
            {
              stage: 'incomplete',
              label: 'Application Started',
              note: 'Draft auto-saved so you can resume anytime',
              actor: 'Candidate Portal',
              timestamp: new Date()
            }
          ]
        }
      },
      { new: true, upsert: true }
    ).populate('job');

    sendEventToUser(req.user._id, 'application_updated', {
      type: 'draft_saved',
      applicationId: String(app._id),
      jobTitle: job.title
    });

    res.json({ application: app });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 1-CLICK COMPLETE / APPLY: auto-fills remaining fields from LinkedIn Profile & Resume and submits immediately!
router.post('/:jobId/one-click-complete', resolveUser, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const existing = await Application.findOne({ user: req.user._id, job: job._id });
    if (existing && existing.status !== 'incomplete') {
      return res.status(400).json({ message: 'Application is already submitted' });
    }

    const customAnswers = req.body.answers || {};
    const mergedInitial = { ...(existing?.draftAnswers || {}), ...customAnswers };
    const { answers, autoFilledKeys } = buildAutofilledAnswers(req.user, job, mergedInitial);

    const ai = evaluateCandidateJobFit(req.user, job);
    const now = new Date();
    const submittedVia = existing ? 'one_click_complete' : 'quick_apply';
    const recentRole = req.user.experiences?.[0]
      ? `${req.user.experiences[0].title} at ${req.user.experiences[0].company}`
      : req.user.headline;

    const defaultCover =
      req.body.coverNote ||
      existing?.coverNote ||
      `Excited to apply for ${job.title} at ${job.company}. With ${ai.candidateYears}+ years of experience (${recentRole}) and ${ai.shortlistScore}% requirement alignment, I can contribute immediately.`;

    const history = existing?.statusHistory ? [...existing.statusHistory] : [];
    history.push({
      stage: 'applied',
      label: existing ? 'Completed via 1-Click Finish' : 'Applied via 1-Click Apply',
      note: `Auto-filled ${autoFilledKeys.length} field(s) using LinkedIn profile & ${req.user.resume?.fileName || 'resume'}`,
      actor: 'LinkedIn Smart Apply',
      timestamp: now
    });

    const app = await Application.findOneAndUpdate(
      { user: req.user._id, job: job._id },
      {
        $set: {
          status: 'applied',
          completionPercent: 100,
          currentStep: 3,
          totalSteps: 3,
          draftAnswers: answers,
          missingFields: [],
          resumeUsed: req.user.resume?.fileName || 'Resume_2026.pdf',
          coverNote: defaultCover,
          submittedVia,
          appliedAt: now,
          lastActivityAt: now,
          liveActivityText: `Submitted via 1-Click • ATS verification queued (${ai.shortlistScore}% match)`,
          aiSnapshot: {
            shortlistScore: ai.shortlistScore,
            placementScore: ai.placementScore
          },
          statusHistory: history
        }
      },
      { new: true, upsert: true }
    ).populate('job');

    const notification = await Notification.create({
      user: req.user._id,
      type: 'status_update',
      title: `Application submitted to ${job.company}`,
      message: `${job.title} moved to Active Applications (${ai.shortlistScore}% AI Shortlist fit).`,
      link: '/jobs/applications'
    });

    sendEventToUser(req.user._id, 'application_updated', {
      type: 'submitted',
      applicationId: String(app._id),
      jobTitle: job.title,
      company: job.company,
      status: 'applied',
      notification
    });

    res.json({
      message: `Application submitted to ${job.company} in 1 click!`,
      application: app,
      autofilledFields: autoFilledKeys
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Simulate/trigger a live recruiter status transition so live status pipeline is demonstrably live
router.post('/:applicationId/simulate-live-update', resolveUser, async (req, res) => {
  try {
    const app = await Application.findOne({
      _id: req.params.applicationId,
      user: req.user._id
    }).populate('job');

    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (app.status === 'incomplete') {
      return res.status(400).json({ message: 'Complete the application first before advancing live status' });
    }

    const currentIndex = STAGE_SEQUENCE.findIndex((s) => s.status === app.status);
    if (currentIndex === -1 || currentIndex >= STAGE_SEQUENCE.length - 1) {
      return res.json({ message: 'Application is already at final offer stage', application: app });
    }

    const nextStage = STAGE_SEQUENCE[currentIndex + 1];
    const now = new Date();
    app.status = nextStage.status;
    app.lastActivityAt = now;
    app.liveActivityText = `${nextStage.activity} • Updated just now`;
    app.statusHistory.push({
      stage: nextStage.status,
      label: nextStage.label,
      note: nextStage.activity,
      actor: `${app.job.company} ${nextStage.actor}`,
      timestamp: now
    });

    await app.save();

    const notification = await Notification.create({
      user: req.user._id,
      type: 'status_update',
      title: `${app.job.company}: ${nextStage.label}`,
      message: `${app.job.title} — ${nextStage.activity}`,
      link: '/jobs/applications'
    });

    sendEventToUser(req.user._id, 'application_updated', {
      type: 'status_progressed',
      applicationId: String(app._id),
      jobTitle: app.job.title,
      company: app.job.company,
      status: nextStage.status,
      label: nextStage.label,
      notification
    });

    res.json({ application: app, stage: nextStage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:applicationId', resolveUser, async (req, res) => {
  try {
    const deleted = await Application.findOneAndDelete({
      _id: req.params.applicationId,
      user: req.user._id
    });
    if (!deleted) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
