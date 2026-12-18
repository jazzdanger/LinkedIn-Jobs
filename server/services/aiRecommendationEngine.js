const { SKILL_ALIASES, extractSkillsFromText } = require('./resumeParser');

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'have',
  'are', 'our', 'you', 'work', 'working', 'team', 'experience', 'role', 'years',
  'using', 'build', 'building', 'ability', 'strong', 'skills', 'knowledge', 'good',
  'into', 'over', 'more', 'than', 'such', 'high', 'quality', 'solutions', 'within'
]);

function normalizeSkill(skill = '') {
  const lower = String(skill).trim().toLowerCase();
  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    if (canonical === lower || aliases.includes(lower)) {
      return canonical;
    }
  }
  return lower;
}

function parseYmToMonths(ym) {
  if (!ym || ym === 'Present' || ym === 'current') {
    const now = new Date();
    return now.getFullYear() * 12 + (now.getMonth() + 1);
  }
  const match = String(ym).match(/^(\d{4})-(\d{1,2})/);
  if (match) {
    return parseInt(match[1], 10) * 12 + parseInt(match[2], 10);
  }
  const yearOnly = String(ym).match(/^(\d{4})/);
  if (yearOnly) {
    return parseInt(yearOnly[1], 10) * 12 + 6;
  }
  return null;
}

function computeTotalExperienceYears(user) {
  const experiences = user.experiences || [];
  const intervals = [];

  for (const exp of experiences) {
    const start = parseYmToMonths(exp.startDate);
    const end = exp.current ? parseYmToMonths('Present') : parseYmToMonths(exp.endDate);
    if (start && end && end >= start) {
      intervals.push([start, end]);
    }
  }

  let experienceMonths = 0;
  if (intervals.length > 0) {
    intervals.sort((a, b) => a[0] - b[0]);
    const merged = [intervals[0]];
    for (let i = 1; i < intervals.length; i += 1) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];
      if (curr[0] <= prev[1]) {
        prev[1] = Math.max(prev[1], curr[1]);
      } else {
        merged.push(curr);
      }
    }
    experienceMonths = merged.reduce((sum, [s, e]) => sum + Math.max(1, e - s), 0);
  }

  const fromLinkedIn = Number((experienceMonths / 12).toFixed(1));
  const fromResume = Number(user.resume?.yearsEstimate || 0);
  return Math.max(fromLinkedIn, fromResume);
}

function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function computeTextOverlapScore(jobText, candidateText) {
  const jobTokens = new Set(tokenize(jobText));
  const candTokens = new Set(tokenize(candidateText));
  if (jobTokens.size === 0 || candTokens.size === 0) return 45;

  let hits = 0;
  for (const token of jobTokens) {
    if (candTokens.has(token)) hits += 1;
  }
  // Typical good overlap for real descriptions is 20-50% of unique tokens
  const ratio = hits / Math.min(jobTokens.size, 36);
  return Math.min(98, Math.max(25, Math.round(30 + ratio * 105)));
}

function evaluateCandidateJobFit(user, job) {
  // 1. Collect all candidate skills from LinkedIn Profile, Experience bullets, and Resume
  const profileSkills = user.skills || [];
  const expSkills = (user.experiences || []).flatMap((e) => [
    ...(e.skillsUsed || []),
    ...extractSkillsFromText(`${e.title} ${e.description}`)
  ]);
  const resumeSkills = [
    ...(user.resume?.parsedSkills || []),
    ...extractSkillsFromText(user.resume?.rawText || '')
  ];

  const candidateSkillMap = new Map();
  for (const raw of [...profileSkills, ...expSkills, ...resumeSkills]) {
    const norm = normalizeSkill(raw);
    if (norm && !candidateSkillMap.has(norm)) {
      candidateSkillMap.set(norm, raw);
    }
  }

  const required = job.requiredSkills || [];
  const preferred = job.preferredSkills || [];

  const matchedRequired = [];
  const missingRequired = [];
  for (const reqSkill of required) {
    if (candidateSkillMap.has(normalizeSkill(reqSkill))) {
      matchedRequired.push(reqSkill);
    } else {
      missingRequired.push(reqSkill);
    }
  }

  const matchedPreferred = [];
  const missingPreferred = [];
  for (const prefSkill of preferred) {
    if (candidateSkillMap.has(normalizeSkill(prefSkill))) {
      matchedPreferred.push(prefSkill);
    } else {
      missingPreferred.push(prefSkill);
    }
  }

  const reqRatio = required.length > 0 ? matchedRequired.length / required.length : 1;
  const prefRatio = preferred.length > 0 ? matchedPreferred.length / preferred.length : 0.7;
  const skillScore = Math.round(Math.min(99, reqRatio * 82 + prefRatio * 18));

  // 2. Experience & Title Alignment against LinkedIn Experiences
  const candidateYears = computeTotalExperienceYears(user);
  const minYears = job.minYears ?? 0;
  const maxYears = job.maxYears ?? minYears + 4;

  let yearsScore = 85;
  let yearsInsight = '';
  if (candidateYears >= minYears && candidateYears <= maxYears + 2) {
    yearsScore = 95;
    yearsInsight = `${candidateYears} yrs experience fits the ${minYears}–${maxYears} yr target`;
  } else if (candidateYears < minYears) {
    const gap = minYears - candidateYears;
    yearsScore = Math.max(38, Math.round(85 - gap * 18));
    yearsInsight = `${candidateYears} yrs vs ${minYears}+ yrs preferred (${gap.toFixed(1)} yr stretch)`;
  } else {
    yearsScore = 88;
    yearsInsight = `${candidateYears} yrs exceeds ${minYears} yr baseline (strong seniority)`;
  }

  const expTitleCorpus = [
    user.headline || '',
    user.about || '',
    ...(user.experiences || []).map((e) => `${e.title} ${e.company} ${e.description}`),
    ...(user.jobPreferences?.targetTitles || [])
  ].join(' ');

  const titleOverlap = computeTextOverlapScore(
    `${job.title} ${job.experienceLevel} ${(job.requirements || []).join(' ')}`,
    expTitleCorpus
  );

  const experienceScore = Math.round(yearsScore * 0.62 + titleOverlap * 0.38);

  // 3. Resume Alignment & Impact Signals
  const resumeCorpus = [
    user.resume?.rawText || '',
    ...(user.resume?.parsedHighlights || []),
    ...(user.experiences || []).map((e) => e.description || '')
  ].join(' ');

  const jobCorpus = [
    job.title,
    job.description,
    ...(job.responsibilities || []),
    ...(job.requirements || [])
  ].join(' ');

  let resumeScore = computeTextOverlapScore(jobCorpus, resumeCorpus);
  const hasQuantifiedImpact = /(\d+%|\d+x|\d+ms|\d+k|\d+m)/i.test(resumeCorpus);
  if (hasQuantifiedImpact) {
    resumeScore = Math.min(98, resumeScore + 6);
  }
  if (!user.resume?.rawText || user.resume.rawText.trim().length < 40) {
    resumeScore = Math.max(35, resumeScore - 18);
  }

  // 4. Preferences, Location & Work Mode Fit
  const prefWorkModes = user.jobPreferences?.workModes || ['Remote', 'Hybrid'];
  const workModeMatches = prefWorkModes.includes(job.workMode);
  const minSal = user.jobPreferences?.minSalary || 0;
  const salaryFits = !minSal || (job.salaryMax || 0) >= minSal * 0.9;
  const prefLocations = (user.jobPreferences?.preferredLocations || []).map((l) => l.toLowerCase());
  const jobLocLower = (job.location || '').toLowerCase();
  const locationMatches =
    job.workMode === 'Remote' ||
    prefLocations.some((pl) => jobLocLower.includes(pl) || pl.includes('remote'));

  const preferenceScore = Math.round(
    (workModeMatches ? 45 : 20) + (salaryFits ? 30 : 12) + (locationMatches ? 25 : 10)
  );

  // 5. Market Competitiveness & Referral Signals (drives Placement Likelihood!)
  const applicants = job.applicantCount || 30;
  let competitionScore = 76;
  let competitionInsight = '';
  if (applicants <= 25) {
    competitionScore = 92;
    competitionInsight = `Low applicant volume (${applicants} applicants) boosts interview conversion`;
  } else if (applicants <= 65) {
    competitionScore = 80;
    competitionInsight = `Moderate applicant pool (${applicants} applicants) with active screening`;
  } else if (applicants <= 120) {
    competitionScore = 66;
    competitionInsight = `Competitive pool (${applicants} applicants) — tailored skills help stand out`;
  } else {
    competitionScore = 52;
    competitionInsight = `High volume (${applicants}+ applicants) lowers raw placement odds`;
  }

  const responseRate = job.recruiterResponseRate || 75;
  const velocityScore = Math.round(
    responseRate * 0.7 + (job.activelyReviewing ? 24 : 8) + (job.verifiedHiring ? 6 : 0)
  );

  const referralConnection = (user.connections || []).find(
    (c) => c.company && c.company.toLowerCase() === (job.company || '').toLowerCase()
  );
  const referralBoost = referralConnection ? (referralConnection.canRefer ? 8 : 5) : 0;

  const marketScore = Math.min(98, Math.round(competitionScore * 0.55 + velocityScore * 0.45));

  // Final Shortlist Probability vs Placement Likelihood
  const rawShortlist =
    skillScore * 0.42 +
    experienceScore * 0.27 +
    resumeScore * 0.21 +
    preferenceScore * 0.1 +
    referralBoost * 0.7;

  const shortlistScore = Math.min(98, Math.max(24, Math.round(rawShortlist)));

  const rawPlacement =
    shortlistScore * 0.56 +
    marketScore * 0.26 +
    preferenceScore * 0.18 +
    referralBoost;

  const placementScore = Math.min(96, Math.max(18, Math.round(rawPlacement)));

  let tier = 'Stretch';
  if (shortlistScore >= 85) tier = 'Top Match';
  else if (shortlistScore >= 72) tier = 'Strong Fit';
  else if (shortlistScore >= 58) tier = 'Good Potential';

  // Explainable, profile-grounded reasons
  const reasons = [];
  if (matchedRequired.length > 0) {
    reasons.push(
      `Covers ${matchedRequired.length}/${required.length} core requirements (${matchedRequired.slice(0, 4).join(', ')})`
    );
  }
  reasons.push(yearsInsight);
  if (referralConnection) {
    reasons.push(
      `Network advantage: ${referralConnection.name} (${referralConnection.title}) works at ${job.company}`
    );
  } else if (hasQuantifiedImpact && resumeScore >= 70) {
    reasons.push('Quantified impact metrics in your resume align closely with role deliverables');
  } else {
    reasons.push(competitionInsight);
  }

  // Concrete gap actions
  const gapActions = [];
  if (missingRequired.length > 0) {
    gapActions.push(
      `Highlight any project or coursework involving ${missingRequired.slice(0, 2).join(' & ')} in your resume summary (+6–10% shortlist boost)`
    );
  }
  if (missingPreferred.length > 0 && gapActions.length < 2) {
    gapActions.push(
      `Nice-to-have edge: adding ${missingPreferred[0]} strengthens final-round placement fit`
    );
  }
  if (!hasQuantifiedImpact) {
    gapActions.push('Add measurable outcomes (e.g., latency %, users served) to your LinkedIn experience bullets');
  }
  if (gapActions.length === 0) {
    gapActions.push('Profile is strongly aligned — applying early maximizes recruiter review speed');
  }

  return {
    shortlistScore,
    placementScore,
    tier,
    candidateYears,
    referralConnection: referralConnection || null,
    breakdown: {
      skillsMatch: {
        score: skillScore,
        matchedRequired,
        missingRequired,
        matchedPreferred,
        missingPreferred
      },
      experienceMatch: {
        score: experienceScore,
        candidateYears,
        requiredRange: `${minYears}–${maxYears} yrs`,
        note: yearsInsight
      },
      resumeAlignment: {
        score: resumeScore,
        hasQuantifiedImpact,
        highlightsUsed: (user.resume?.parsedHighlights || []).slice(0, 2)
      },
      marketCompetitiveness: {
        score: marketScore,
        applicantCount: applicants,
        recruiterResponseRate: responseRate,
        workModeMatches,
        salaryFits,
        insight: competitionInsight
      }
    },
    reasons: reasons.slice(0, 3),
    gapActions: gapActions.slice(0, 2)
  };
}

module.exports = {
  evaluateCandidateJobFit,
  computeTotalExperienceYears
};
