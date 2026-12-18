import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Radio,
  Sparkles,
  FastForward,
  Trash2
} from 'lucide-react';
import { PIPELINE_STAGES, formatRelativeDate, scoreBadgeTheme } from '../../utils/formatters';

export default function LiveStatusTracker({
  application,
  onSimulateUpdate,
  onWithdraw,
  simulatingId
}) {
  const [expanded, setExpanded] = useState(false);
  const { job, aiEvaluation } = application;
  if (!job) return null;

  const currentIdx = Math.max(
    0,
    PIPELINE_STAGES.findIndex((s) => s.key === application.status)
  );
  const shortlistTheme = scoreBadgeTheme(
    aiEvaluation?.shortlistScore || application.aiSnapshot?.shortlistScore || 0
  );
  const isFinal = application.status === 'offer' || application.status === 'rejected';
  const isSimulating = simulatingId === application._id;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
            style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
          >
            {job.companyLogoText || job.company.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-base text-slate-900">{job.title}</h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border tabular-nums ${shortlistTheme.pill}`}
              >
                <Sparkles className="w-3 h-3" />
                {aiEvaluation?.shortlistScore || application.aiSnapshot?.shortlistScore}% Shortlist Fit
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600 mt-0.5">
              {job.company} · {job.location} ({job.workMode}) · Applied{' '}
              {formatRelativeDate(application.appliedAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isFinal && (
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => onSimulateUpdate(application._id)}
              title="Advance this application along the live recruiter pipeline (SSE)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-linkedin-blueSoft text-linkedin-blue border border-linkedin-blue/20 text-xs font-semibold hover:bg-linkedin-blue hover:text-white transition disabled:opacity-60"
            >
              <FastForward className="w-3.5 h-3.5" />
              {isSimulating ? 'Updating...' : 'Simulate Live Update'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onWithdraw(application._id, job.title)}
            title="Withdraw application"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-800 font-medium">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <Radio className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{application.liveActivityText}</span>
        </div>
        <span className="text-[11px] font-medium text-slate-500">
          Updated {formatRelativeDate(application.lastActivityAt)}
        </span>
      </div>

      {/* 6-Stage Visual Pipeline Stepper */}
      <div className="pt-1">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {PIPELINE_STAGES.map((stage, idx) => {
            const completed = idx < currentIdx;
            const active = idx === currentIdx;
            return (
              <div key={stage.key} className="flex flex-col gap-1.5">
                <div
                  className={`h-2 rounded-full transition-all ${
                    completed
                      ? 'bg-emerald-500'
                      : active
                        ? 'bg-linkedin-blue ring-2 ring-linkedin-blue/20'
                        : 'bg-slate-200'
                  }`}
                />
                <div className="flex items-center gap-1">
                  {completed && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                  <span
                    className={`text-[11px] leading-tight ${
                      active
                        ? 'font-bold text-linkedin-blue'
                        : completed
                          ? 'font-semibold text-emerald-700'
                          : 'text-slate-400 font-medium'
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Live Audit Timeline */}
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? 'Hide Status Timeline' : `View Status Timeline (${application.statusHistory?.length || 0})`}
        </button>

        {expanded && (
          <div className="mt-3 pl-3 border-l-2 border-slate-200 space-y-3">
            {[...(application.statusHistory || [])].reverse().map((ev, idx) => (
              <div key={ev._id || idx} className="relative pl-3">
                <span className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-linkedin-blue ring-4 ring-white" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">{ev.label}</p>
                  <span className="text-[11px] text-slate-400">{formatRelativeDate(ev.timestamp)}</span>
                </div>
                {ev.note && <p className="text-xs text-slate-600 mt-0.5">{ev.note}</p>}
                <p className="text-[11px] text-slate-400 mt-0.5">Actor: {ev.actor}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
