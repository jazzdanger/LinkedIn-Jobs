import React from 'react';
import { AlarmClock, Sparkles, Star, Zap } from 'lucide-react';
import { formatHoursRemaining, scoreBadgeTheme } from '../../utils/formatters';

export default function EndingStarredCard({
  item,
  onOneClickApply,
  onUnstar,
  completingId
}) {
  const { job, aiEvaluation, hoursRemaining, existingDraft, autofillPreview = [] } = item;
  if (!job) return null;

  const isBusy = completingId === job._id;
  const theme = scoreBadgeTheme(aiEvaluation?.shortlistScore || 0);
  const urgent = hoursRemaining <= 24;

  return (
    <div
      className={`rounded-2xl border p-5 shadow-card flex flex-col justify-between gap-4 transition ${
        urgent
          ? 'bg-gradient-to-br from-rose-50/70 via-white to-amber-50/40 border-rose-200'
          : 'bg-white border-amber-200'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
              style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
            >
              {job.companyLogoText || job.company.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-display font-bold text-sm text-slate-900">{job.title}</h3>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {job.company} · {job.workMode} · {job.salaryLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onUnstar(job._id)}
            title="Remove star"
            className="p-1.5 rounded-lg bg-amber-50 text-amber-500 hover:bg-amber-100 transition"
          >
            <Star className="w-4 h-4 fill-amber-400" />
          </button>
        </div>

        {/* Urgency + AI Fit Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums border ${
              urgent
                ? 'bg-rose-100 text-rose-800 border-rose-200'
                : 'bg-amber-100 text-amber-800 border-amber-200'
            }`}
          >
            <AlarmClock className="w-3.5 h-3.5" />
            Ends in {formatHoursRemaining(hoursRemaining)}
          </span>

          {aiEvaluation && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border tabular-nums ${theme.pill}`}
            >
              <Sparkles className="w-3 h-3" />
              {aiEvaluation.shortlistScore}% Shortlist · {aiEvaluation.placementScore}% Placement
            </span>
          )}
        </div>

        <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 text-xs text-slate-600">
          {existingDraft ? (
            <p className="font-medium text-amber-800">
              Partial draft saved ({existingDraft.completionPercent}%) — ready to auto-complete remaining answers.
            </p>
          ) : (
            <p>
              Starred role closing soon. 1-Click Apply autofills {autofillPreview.length} screening field(s) using{' '}
              <span className="font-semibold text-slate-800">your Resume & Profile</span>.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={isBusy}
        onClick={() => onOneClickApply(job._id)}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-linkedin-blue transition shadow-sm disabled:opacity-60"
      >
        <Zap className="w-4 h-4 text-amber-400" />
        {isBusy
          ? 'Submitting...'
          : existingDraft
            ? '1-Click Complete & Beat Deadline'
            : '1-Click Apply Before Deadline'}
      </button>
    </div>
  );
}
