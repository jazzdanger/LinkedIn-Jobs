import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  FileUser,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
  AlertTriangle,
  Users
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { scoreBadgeTheme } from '../utils/formatters';
import AiMatchBreakdownModal from '../components/jobs/AiMatchBreakdownModal';

export default function AiRecommendationsPage() {
  const { user, toggleStar, pushToast, refreshMe } = useAuth();
  const [data, setData] = useState({ recommendations: [], summary: null });
  const [rankBy, setRankBy] = useState('shortlist');
  const [minScore, setMinScore] = useState('0');
  const [includeApplied, setIncludeApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [modalJob, setModalJob] = useState(null);

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAiRecommendations({
        rankBy,
        minScore,
        includeApplied: includeApplied ? 'true' : 'false'
      });
      setData(res);
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setLoading(false);
    }
  }, [rankBy, minScore, includeApplied, pushToast]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const handleApply = async (jobId) => {
    setApplyingId(jobId);
    try {
      const res = await api.oneClickComplete(jobId);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: res.message || 'Applied in 1 click!',
        message: 'Moved into Active Applications with live tracking.'
      });
      await loadRecommendations();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setApplyingId(null);
    }
  };

  const handleStar = async (jobId) => {
    const starred = await toggleStar(jobId);
    setData((prev) => ({
      ...prev,
      recommendations: prev.recommendations.map((j) =>
        j._id === jobId ? { ...j, isStarred: starred } : j
      )
    }));
  };

  const summary = data.summary;

  return (
    <div className="space-y-6">
      {/* AI Engine Context Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-[#0A2540] to-[#0A66C2] text-white p-6 shadow-elevated">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-sky-200">
              <Sparkles className="w-3.5 h-3.5" /> AI Shortlist & Placement Engine
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Jobs Where You’re Most Likely to Get Shortlisted & Placed
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Evaluated dynamically against{' '}
              <span className="font-semibold text-white">{user?.resume?.fileName || 'your resume'}</span>,{' '}
              <span className="font-semibold text-white">{user?.experiences?.length || 0} LinkedIn experiences</span>,{' '}
              <span className="font-semibold text-white">{user?.skills?.length || 0} verified skills</span>, applicant
              competition, and hiring team response rates.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">Top Tier (85%+)</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                {summary?.topTierCount ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">Strong Fit</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                {summary?.strongFitCount ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">Avg Top Fit</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5 text-emerald-300">
                {summary?.avgTopShortlistScore ? `${summary.avgTopShortlistScore}%` : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Skill Gap Insight + Quick Resume Link */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Top placement unlockers across open roles:</span>
            {summary?.topSkillGaps?.length ? (
              summary.topSkillGaps.map((g) => (
                <span
                  key={g.skill}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
                >
                  {g.skill} ({g.jobCount} roles)
                </span>
              ))
            ) : (
              <span className="text-emerald-300 font-semibold">Your stack covers almost all open requirements!</span>
            )}
          </div>

          <Link
            to="/jobs/resume"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-900 px-3.5 py-2 text-xs font-bold hover:bg-sky-50 transition"
          >
            <FileUser className="w-3.5 h-3.5 text-linkedin-blue" /> Update Resume / Experiences
          </Link>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">Rank By:</span>
          <button
            type="button"
            onClick={() => setRankBy('shortlist')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              rankBy === 'shortlist'
                ? 'bg-linkedin-blue text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Shortlist Probability
          </button>
          <button
            type="button"
            onClick={() => setRankBy('placement')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              rankBy === 'placement'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Placement Likelihood
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="0">All Match Tiers</option>
            <option value="85">85%+ Top Matches Only</option>
            <option value="70">70%+ Strong Fit & Up</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeApplied}
              onChange={(e) => setIncludeApplied(e.target.checked)}
              className="rounded border-slate-300 text-linkedin-blue focus:ring-linkedin-blue"
            />
            Include already applied
          </label>
        </div>
      </div>

      {/* Recommendations Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Running multi-factor AI matching across Resume, Experiences & Live Competition...
        </div>
      ) : data.recommendations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No jobs match the selected minimum threshold. Lower the threshold or update your skills!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data.recommendations.map((job, index) => {
            const ai = job.aiEvaluation;
            const sTheme = scoreBadgeTheme(ai.shortlistScore);
            const pTheme = scoreBadgeTheme(ai.placementScore);
            const alreadyApplied = job.application && job.application.status !== 'incomplete';

            return (
              <div
                key={job._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="space-y-4">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                        style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
                      >
                        {job.companyLogoText}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                            #{index + 1}
                          </span>
                          <h3 className="font-display font-bold text-base text-slate-900">{job.title}</h3>
                        </div>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">
                          {job.company} · {job.location} ({job.workMode}) · {job.salaryLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStar(job._id)}
                      className={`p-2 rounded-xl border transition ${
                        job.isStarred
                          ? 'bg-amber-50 border-amber-200 text-amber-500'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${job.isStarred ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>

                  {/* Dual Probability Meters */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>Shortlist Odds</span>
                        <span className={`font-bold ${sTheme.text}`}>{ai.tier}</span>
                      </div>
                      <p className={`font-display text-2xl font-extrabold tabular-nums mt-0.5 ${sTheme.text}`}>
                        {ai.shortlistScore}%
                      </p>
                      <div className="h-1.5 rounded-full bg-slate-200 mt-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${sTheme.bar}`} style={{ width: `${ai.shortlistScore}%` }} />
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>Placement Odds</span>
                        <span>{job.applicantCount} applied</span>
                      </div>
                      <p className={`font-display text-2xl font-extrabold tabular-nums mt-0.5 ${pTheme.text}`}>
                        {ai.placementScore}%
                      </p>
                      <div className="h-1.5 rounded-full bg-slate-200 mt-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${pTheme.bar}`} style={{ width: `${ai.placementScore}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Reasons */}
                  <div className="space-y-1.5">
                    {ai.reasons.map((r, i) => (
                      <p key={i} className="text-xs text-slate-700 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </p>
                    ))}
                  </div>

                  {/* Skill Chips Preview */}
                  <div className="flex flex-wrap gap-1.5">
                    {ai.breakdown.skillsMatch.matchedRequired.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800"
                      >
                        ✓ {s}
                      </span>
                    ))}
                    {ai.breakdown.skillsMatch.missingRequired.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-800"
                      >
                        + {s}
                      </span>
                    ))}
                  </div>

                  {ai.referralConnection && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <Users className="w-3.5 h-3.5" />
                      Referral available via {ai.referralConnection.name}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalJob(job)}
                    className="text-xs font-bold text-linkedin-blue hover:underline"
                  >
                    View Match Math & Gap Tips
                  </button>

                  {alreadyApplied ? (
                    <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold capitalize">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {job.application.status.replace('_', ' ')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={applyingId === job._id}
                      onClick={() => handleApply(job._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white hover:bg-linkedin-blueDark transition shadow-sm disabled:opacity-60"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {applyingId === job._id
                        ? 'Applying...'
                        : job.application?.status === 'incomplete'
                          ? '1-Click Finish Draft'
                          : '1-Click Apply'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AiMatchBreakdownModal job={modalJob} onClose={() => setModalJob(null)} />
    </div>
  );
}
