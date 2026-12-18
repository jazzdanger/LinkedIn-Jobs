const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { optionalUser, resolveUser } = require('../middleware/auth');
const { evaluateCandidateJobFit } = require('../services/aiRecommendationEngine');

const router = express.Router();

function enrichJobForUser(jobDoc, user, appMap, starredSet) {
  const job = jobDoc.toObject ? jobDoc.toObject() : { ...jobDoc };
  const aiEvaluation = user ? evaluateCandidateJobFit(user, job) : null;
  const app = appMap.get(String(job._id)) || null;
  const hoursRemaining = Math.max(
    0,
    Math.round((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60))
  );

  return {
    ...job,
    aiEvaluation,
    isStarred: starredSet.has(String(job._id)),
    hoursRemaining,
    isEndingSoon: hoursRemaining > 0 && hoursRemaining <= 72,
    application: app
      ? {
          _id: app._id,
          status: app.status,
          completionPercent: app.completionPercent,
          appliedAt: app.appliedAt,
          submittedVia: app.submittedVia
        }
      : null
  };
}

router.get('/', optionalUser, async (req, res) => {
  try {
    const { q, workMode, experienceLevel, easyApply, endingSoon, sort } = req.query;
    const filter = {};

    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { location: regex },
        { requiredSkills: regex },
        { preferredSkills: regex }
      ];
    }
    if (workMode && workMode !== 'All') filter.workMode = workMode;
    if (experienceLevel && experienceLevel !== 'All') filter.experienceLevel = experienceLevel;
    if (easyApply === 'true') filter.easyApply = true;
    if (endingSoon === 'true') {
      const now = new Date();
      filter.deadline = { $gt: now, $lte: new Date(now.getTime() + 72 * 60 * 60 * 1000) };
    }

    const jobs = await Job.find(filter).sort({ postedAt: -1 });
    const apps = req.user ? await Application.find({ user: req.user._id }) : [];
    const appMap = new Map(apps.map((a) => [String(a.job), a]));
    const starredSet = new Set((req.user?.starredJobIds || []).map(String));

    let enriched = jobs.map((j) => enrichJobForUser(j, req.user, appMap, starredSet));

    if (sort === 'ai_match') {
      enriched.sort(
        (a, b) => (b.aiEvaluation?.shortlistScore || 0) - (a.aiEvaluation?.shortlistScore || 0)
      );
    } else if (sort === 'placement') {
      enriched.sort(
        (a, b) => (b.aiEvaluation?.placementScore || 0) - (a.aiEvaluation?.placementScore || 0)
      );
    } else if (sort === 'deadline') {
      enriched.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else if (sort === 'salary') {
      enriched.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0));
    }

    res.json({ jobs: enriched, total: enriched.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/ai-recommendations', resolveUser, async (req, res) => {
  try {
    const { rankBy = 'shortlist', includeApplied = 'false', minScore = '0' } = req.query;
    const [jobs, apps] = await Promise.all([
      Job.find({ deadline: { $gt: new Date() } }),
      Application.find({ user: req.user._id })
    ]);

    const appMap = new Map(apps.map((a) => [String(a.job), a]));
    const starredSet = new Set((req.user.starredJobIds || []).map(String));

    let evaluated = jobs.map((j) => enrichJobForUser(j, req.user, appMap, starredSet));

    if (includeApplied !== 'true') {
      evaluated = evaluated.filter(
        (j) => !j.application || j.application.status === 'incomplete'
      );
    }

    const threshold = parseInt(minScore, 10) || 0;
    evaluated = evaluated.filter(
      (j) => (j.aiEvaluation?.shortlistScore || 0) >= threshold
    );

    evaluated.sort((a, b) => {
      if (rankBy === 'placement') {
        return (b.aiEvaluation?.placementScore || 0) - (a.aiEvaluation?.placementScore || 0);
      }
      return (b.aiEvaluation?.shortlistScore || 0) - (a.aiEvaluation?.shortlistScore || 0);
    });

    // Aggregate top missing skills across the top 10 high-opportunity jobs
    const skillGapCounts = new Map();
    for (const item of evaluated.slice(0, 10)) {
      const missing = item.aiEvaluation?.breakdown?.skillsMatch?.missingRequired || [];
      for (const sk of missing) {
        skillGapCounts.set(sk, (skillGapCounts.get(sk) || 0) + 1);
      }
    }
    const topSkillGaps = [...skillGapCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([skill, jobCount]) => ({ skill, jobCount }));

    const topTierCount = evaluated.filter((j) => (j.aiEvaluation?.shortlistScore || 0) >= 85).length;
    const strongFitCount = evaluated.filter(
      (j) => (j.aiEvaluation?.shortlistScore || 0) >= 72 && (j.aiEvaluation?.shortlistScore || 0) < 85
    ).length;

    const avgShortlist =
      evaluated.length > 0
        ? Math.round(
            evaluated.slice(0, 8).reduce((sum, j) => sum + (j.aiEvaluation?.shortlistScore || 0), 0) /
              Math.min(8, evaluated.length)
          )
        : 0;

    res.json({
      recommendations: evaluated,
      summary: {
        totalEvaluated: evaluated.length,
        topTierCount,
        strongFitCount,
        avgTopShortlistScore: avgShortlist,
        topSkillGaps
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/saved', resolveUser, async (req, res) => {
  try {
    const starredIds = req.user.starredJobIds || [];
    const [jobs, apps] = await Promise.all([
      Job.find({ _id: { $in: starredIds } }).sort({ deadline: 1 }),
      Application.find({ user: req.user._id, job: { $in: starredIds } })
    ]);
    const appMap = new Map(apps.map((a) => [String(a.job), a]));
    const starredSet = new Set(starredIds.map(String));

    const enriched = jobs.map((j) => enrichJobForUser(j, req.user, appMap, starredSet));
    res.json({ jobs: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', optionalUser, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const apps = req.user ? await Application.find({ user: req.user._id, job: job._id }) : [];
    const appMap = new Map(apps.map((a) => [String(a.job), a]));
    const starredSet = new Set((req.user?.starredJobIds || []).map(String));

    res.json({ job: enrichJobForUser(job, req.user, appMap, starredSet) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/star', resolveUser, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const targetId = String(job._id);
    const existingIdx = (req.user.starredJobIds || []).findIndex((id) => String(id) === targetId);
    let starred = false;
    if (existingIdx >= 0) {
      req.user.starredJobIds.splice(existingIdx, 1);
      starred = false;
    } else {
      req.user.starredJobIds.push(job._id);
      starred = true;
    }
    await req.user.save();

    res.json({
      starred,
      starredJobIds: req.user.starredJobIds.map(String)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
module.exports.enrichJobForUser = enrichJobForUser;
