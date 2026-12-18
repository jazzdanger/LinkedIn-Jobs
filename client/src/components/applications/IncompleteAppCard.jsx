import React from 'react';
import { Clock, FileEdit, Sparkles, Trash2, Zap } from 'lucide-react';
import { formatHoursRemaining, scoreBadgeTheme } from '../../utils/formatters';

export default function IncompleteAppCard({
  application,
  onOneClickComplete,
  onReviewDraft,
  onDiscard,
  completingId
}) {
  const { job, aiEvaluation, autofillPreview = [], missingFields = [] } = application;
  if (!job) return null;

  const isBusy = completingId === job._id;
  const theme = scoreBadgeTheme(aiEvaluation?.shortlistScore || 0);

  return (
    <div className="bg-white rounded-2xl border border-amber-200/90 shadow-card p-5 flex flex-col justify-between gap-4">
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
              <h3 className="font-display font-bold text-sm text-slate-900">{job.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {job.company} · {job.workMode} · {job.salaryLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDiscard(application._id, job.title)}
            title="Discard draft"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-800">
              {application.completionPercent}% Ready — Incomplete Application
            </span>
            {application.hoursRemaining <= 96 && (
              <span className="inline-flex items-center gap-1 text-rose-600 font-semibold tabular-nums">
                <Clock className="w-3 h-3" /> {formatHoursRemaining(application.hoursRemaining)}
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-amber-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${application.completionPercent}%` }}
            />
          </div>
        </div>

        {/* Missing Fields & Autofill Preview */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Remaining Fields ({missingFields.length})
            </span>
            {aiEvaluation && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${theme.pill}`}
              >
                <Sparkles className="w-2.5 h-2.5" /> {aiEvaluation.shortlistScore}% Shortlist
              </span>
            )}
          </div>

          <ul className="space-y-1">
            {missingFields.slice(0, 3).map((field, idx) => (
              <li key={idx} className="text-xs text-slate-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span className="truncate">{field}</span>
              </li>
            ))}
          </ul>

          {autofillPreview.length > 0 && (
            <p className="text-[11px] text-emerald-700 font-medium pt-1 border-t border-slate-200/70">
              1-Click Autofill ready using your Resume & LinkedIn preferences ({autofillPreview.length} fields).
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onOneClickComplete(job._id)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-linkedin-blueDark transition shadow-sm disabled:opacity-60"
        >
          <Zap className="w-4 h-4" />
          {isBusy ? 'Completing...' : '1-Click Complete & Submit'}
        </button>

        <button
          type="button"
          onClick={() => onReviewDraft(job, application)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <FileEdit className="w-3.5 h-3.5" /> Review
        </button>
      </div>
    </div>
  );
}
