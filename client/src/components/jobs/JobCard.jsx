import React from 'react';
import { Clock, MapPin, Star, Sparkles, CheckCircle2, Zap } from 'lucide-react';
import { formatHoursRemaining, scoreBadgeTheme } from '../../utils/formatters';

export default function JobCard({ job, selected, onSelect, onToggleStar }) {
  const ai = job.aiEvaluation;
  const shortlistTheme = scoreBadgeTheme(ai?.shortlistScore || 0);
  const appStatus = job.application?.status;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(job)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect(job);
      }}
      className={`group rounded-2xl p-4 transition cursor-pointer border text-left ${
        selected
          ? 'bg-linkedin-blueSoft/60 border-linkedin-blue shadow-sm'
          : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-card'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0 shadow-sm"
          style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
        >
          {job.companyLogoText || job.company.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-linkedin-blue transition line-clamp-1">
              {job.title}
            </h3>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(job._id);
              }}
              title={job.isStarred ? 'Unstar job' : 'Star job for deadline reminders'}
              className={`p-1.5 rounded-lg transition shrink-0 ${
                job.isStarred
                  ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                  : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100'
              }`}
            >
              <Star className={`w-4 h-4 ${job.isStarred ? 'fill-amber-400' : ''}`} />
            </button>
          </div>

          <p className="text-xs font-medium text-slate-700 mt-0.5">{job.company}</p>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {job.location}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
              {job.workMode}
            </span>
            <span className="font-semibold text-slate-700">{job.salaryLabel}</span>
          </div>

          {/* Crisp AI Fit + Status Row */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {ai && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border tabular-nums ${shortlistTheme.pill}`}
              >
                <Sparkles className="w-3 h-3" />
                {ai.shortlistScore}% Shortlist · {ai.placementScore}% Placement
              </span>
            )}

            {job.isEndingSoon && !appStatus && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold tabular-nums">
                <Clock className="w-3 h-3" /> {formatHoursRemaining(job.hoursRemaining)}
              </span>
            )}

            {appStatus === 'incomplete' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                <Zap className="w-3 h-3" /> Draft {job.application.completionPercent}%
              </span>
            )}

            {appStatus && appStatus !== 'incomplete' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold capitalize">
                <CheckCircle2 className="w-3 h-3" /> {appStatus.replace('_', ' ')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
