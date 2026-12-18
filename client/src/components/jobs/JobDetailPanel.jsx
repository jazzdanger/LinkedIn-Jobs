import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
  ArrowUpRight,
  FileEdit
} from 'lucide-react';
import { formatHoursRemaining, formatRelativeDate, scoreBadgeTheme } from '../../utils/formatters';

export default function JobDetailPanel({
  job,
  onToggleStar,
  onOneClickApply,
  onOpenDraftModal,
  onInspectAi,
  applyingId
}) {
  if (!job) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
        Select a job on the left to inspect requirements, AI shortlist odds, and 1-click apply options.
      </div>
    );
  }

  const ai = job.aiEvaluation;
  const appStatus = job.application?.status;
  const matchedSet = new Set(
    [
      ...(ai?.breakdown?.skillsMatch?.matchedRequired || []),
      ...(ai?.breakdown?.skillsMatch?.matchedPreferred || [])
    ].map((s) => s.toLowerCase())
  );

  const shortlistTheme = scoreBadgeTheme(ai?.shortlistScore || 0);
  const isApplying = applyingId === job._id;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
      {/* Top Hero */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-lg shrink-0 shadow-sm"
              style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
            >
              {job.companyLogoText || job.company.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-extrabold text-slate-900">{job.title}</h2>
                {job.verifiedHiring && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-linkedin-blue text-[11px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Hiring
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-1">
                {job.company} · <span className="font-normal text-slate-500">{job.industry}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {job.location} ({job.workMode})
                </span>
                <span>•</span>
                <span>{job.experienceLevel} ({job.minYears}–{job.maxYears} yrs)</span>
                <span>•</span>
                <span className="font-semibold text-slate-800">{job.salaryLabel}</span>
                <span>•</span>
                <span>Posted {formatRelativeDate(job.postedAt)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleStar(job._id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition shrink-0 ${
              job.isStarred
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Star className={`w-4 h-4 ${job.isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
            {job.isStarred ? 'Starred' : 'Star'}
          </button>
        </div>

        {/* Action Row */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {appStatus && appStatus !== 'incomplete' ? (
            <>
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold capitalize">
                <CheckCircle2 className="w-4 h-4" /> Status: {appStatus.replace('_', ' ')}
              </span>
              <Link
                to="/jobs/applications"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
              >
                Track Live Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isApplying}
                onClick={() => onOneClickApply(job._id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linkedin-blue text-white text-xs font-bold hover:bg-linkedin-blueDark transition shadow-sm disabled:opacity-60"
              >
                <Zap className="w-4 h-4" />
                {isApplying
                  ? 'Completing...'
                  : appStatus === 'incomplete'
                    ? `1-Click Complete (${job.application.completionPercent}% Draft)`
                    : '1-Click Apply with Profile'}
              </button>

              <button
                type="button"
                onClick={() => onOpenDraftModal(job)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
              >
                <FileEdit className="w-3.5 h-3.5" />
                {appStatus === 'incomplete' ? 'Review Draft Answers' : 'Customize / Save Draft'}
              </button>
            </>
          )}

          {job.hoursRemaining <= 72 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold tabular-nums ml-auto">
              <Clock className="w-3.5 h-3.5" /> Deadline: {formatHoursRemaining(job.hoursRemaining)}
            </span>
          )}
        </div>
      </div>

      {/* Body Content */}
      <div className="p-6 space-y-6">
        {/* AI Fit Callout Card */}
        {ai && (
          <div className="rounded-2xl border border-linkedin-blue/20 bg-gradient-to-br from-linkedin-blueSoft/80 via-white to-emerald-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-linkedin-blue text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    AI Shortlist & Placement Fit
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Compared against your Resume & {ai.candidateYears} yrs LinkedIn Experience
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInspectAi(job)}
                className="text-xs font-bold text-linkedin-blue hover:underline"
              >
                Inspect Breakdown →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                <span className="text-[11px] font-semibold text-slate-500 block">Shortlist Odds</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className={`font-display text-2xl font-extrabold tabular-nums ${shortlistTheme.text}`}>
                    {ai.shortlistScore}%
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">{ai.tier}</span>
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                <span className="text-[11px] font-semibold text-slate-500 block">Placement Likelihood</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-display text-2xl font-extrabold tabular-nums text-linkedin-blue">
                    {ai.placementScore}%
                  </span>
                  <span className="text-[11px] text-slate-500">{job.applicantCount} applicants</span>
                </div>
              </div>
            </div>

            <ul className="mt-3.5 space-y-1.5">
              {ai.reasons.map((r, i) => (
                <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Hiring Signals */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 p-3.5 flex items-center gap-3">
            <Users className="w-4 h-4 text-linkedin-blue shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-800">{job.recruiterResponseRate}% Response Rate</p>
              <p className="text-[11px] text-slate-500">Avg reply in ~{job.avgResponseDays} days</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 flex items-center gap-3">
            <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-800">{job.companySize}</p>
              <p className="text-[11px] text-slate-500">{job.hiringManager?.name} · {job.hiringManager?.activeText}</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-800">
                {job.activelyReviewing ? 'Actively Reviewing' : 'Standard Review'}
              </p>
              <p className="text-[11px] text-slate-500">{job.applicantCount} total applicants</p>
            </div>
          </div>
        </div>

        {/* Skills Matrix */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Required & Preferred Stack
          </h4>
          <div className="flex flex-wrap gap-2">
            {(job.requiredSkills || []).map((sk) => {
              const hasIt = matchedSet.has(sk.toLowerCase());
              return (
                <span
                  key={sk}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    hasIt
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {hasIt && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                  {sk}
                </span>
              );
            })}
            {(job.preferredSkills || []).map((sk) => {
              const hasIt = matchedSet.has(sk.toLowerCase());
              return (
                <span
                  key={`pref-${sk}`}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-dashed ${
                    hasIt
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-800'
                      : 'bg-white border-slate-300 text-slate-500'
                  }`}
                >
                  {sk} (Nice-to-have)
                </span>
              );
            })}
          </div>
        </div>

        {/* Role Description */}
        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              About the Role
            </h4>
            <p>{job.description}</p>
          </div>

          {job.responsibilities?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Key Responsibilities
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                {job.responsibilities.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Qualifications
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                {job.requirements.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
