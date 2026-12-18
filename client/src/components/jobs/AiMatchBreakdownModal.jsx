import React from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle, TrendingUp, Award, Users } from 'lucide-react';
import { scoreBadgeTheme } from '../../utils/formatters';

export default function AiMatchBreakdownModal({ job, onClose }) {
  if (!job || !job.aiEvaluation) return null;
  const ai = job.aiEvaluation;
  const { skillsMatch, experienceMatch, resumeAlignment, marketCompetitiveness } = ai.breakdown;
  const shortlistTheme = scoreBadgeTheme(ai.shortlistScore);
  const placementTheme = scoreBadgeTheme(ai.placementScore);

  const metrics = [
    {
      label: 'Skills & Stack Alignment (42% weight)',
      score: skillsMatch.score,
      detail: `${skillsMatch.matchedRequired.length}/${
        skillsMatch.matchedRequired.length + skillsMatch.missingRequired.length
      } required skills matched`
    },
    {
      label: 'LinkedIn Experience & Seniority (27% weight)',
      score: experienceMatch.score,
      detail: experienceMatch.note
    },
    {
      label: 'Resume Deliverables & Impact (21% weight)',
      score: resumeAlignment.score,
      detail: resumeAlignment.hasQuantifiedImpact
        ? 'Quantified metrics detected in resume bullets'
        : 'Add measurable metrics to boost ATS strength'
    },
    {
      label: 'Market Competition & Velocity',
      score: marketCompetitiveness.score,
      detail: marketCompetitiveness.insight
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-elevated border border-slate-200 overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-linkedin-blue">
              <Sparkles className="w-3.5 h-3.5" /> AI Shortlist & Placement Breakdown
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
              {job.title} — {job.company}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto thin-scroll space-y-6">
          {/* Dual Score Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-600" /> Shortlist Probability
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${shortlistTheme.pill}`}>
                  {ai.tier}
                </span>
              </div>
              <p className={`font-display text-3xl font-extrabold tabular-nums mt-2 ${shortlistTheme.text}`}>
                {ai.shortlistScore}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Odds of passing ATS + recruiter review based on your Resume & LinkedIn Experience.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-linkedin-blue" /> Placement Likelihood
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {marketCompetitiveness.applicantCount} applicants
                </span>
              </div>
              <p className={`font-display text-3xl font-extrabold tabular-nums mt-2 ${placementTheme.text}`}>
                {ai.placementScore}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Factors competition volume, {marketCompetitiveness.recruiterResponseRate}% response rate & referral signals.
              </p>
            </div>
          </div>

          {ai.referralConnection && (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
              <Users className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Network Referral Boost:</strong> You are connected to{' '}
                <strong>{ai.referralConnection.name}</strong> ({ai.referralConnection.title}) at {job.company}.
              </span>
            </div>
          )}

          {/* Score Pillars */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Evaluation Signals
            </h4>
            {metrics.map((m) => {
              const theme = scoreBadgeTheme(m.score);
              return (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{m.label}</span>
                    <span className={`font-bold tabular-nums ${theme.text}`}>{m.score}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${theme.bar}`} style={{ width: `${m.score}%` }} />
                  </div>
                  <p className="text-xs text-slate-500">{m.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Skills Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
              <h5 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-2.5">
                <CheckCircle2 className="w-4 h-4" /> Matched Skills
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {[...skillsMatch.matchedRequired, ...skillsMatch.matchedPreferred].map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-medium text-emerald-800"
                  >
                    {sk}
                  </span>
                ))}
                {skillsMatch.matchedRequired.length === 0 && (
                  <span className="text-xs text-slate-500">No direct overlaps yet</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
              <h5 className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-2.5">
                <AlertCircle className="w-4 h-4" /> Missing / Growth Skills
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {[...skillsMatch.missingRequired, ...skillsMatch.missingPreferred].map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-xs font-medium text-amber-800"
                  >
                    {sk}
                  </span>
                ))}
                {skillsMatch.missingRequired.length === 0 && skillsMatch.missingPreferred.length === 0 && (
                  <span className="text-xs text-emerald-700 font-medium">Zero skill gaps detected!</span>
                )}
              </div>
            </div>
          </div>

          {/* Actionable Boost Tips */}
          <div className="rounded-xl bg-linkedin-blueSoft/70 border border-linkedin-blue/20 p-4">
            <h5 className="text-xs font-bold text-linkedin-blue mb-2">
              How to Improve Placement Odds
            </h5>
            <ul className="space-y-1.5">
              {ai.gapActions.map((tip, idx) => (
                <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                  <span className="font-bold text-linkedin-blue">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
