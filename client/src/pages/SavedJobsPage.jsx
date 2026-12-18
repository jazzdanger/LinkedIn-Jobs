import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, Sparkles, Star, Zap, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatHoursRemaining, scoreBadgeTheme } from '../utils/formatters';

export default function SavedJobsPage() {
  const { toggleStar, pushToast, refreshMe } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getSavedJobs();
      setJobs(data.jobs || []);
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleUnstar = async (jobId) => {
    await toggleStar(jobId);
    setJobs((prev) => prev.filter((j) => j._id !== jobId));
  };

  const handleOneClick = async (jobId) => {
    setApplyingId(jobId);
    try {
      const res = await api.oneClickComplete(jobId);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: res.message || 'Submitted!',
        message: 'Added to Active Applications.'
      });
      await loadSaved();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-amber-500" /> Saved & Starred Jobs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Starred roles sorted by earliest deadline. Roles closing within 96h also surface in Applications Hub for 1-click completion.
          </p>
        </div>
        <Link
          to="/jobs/applications"
          className="rounded-xl bg-linkedin-blueSoft text-linkedin-blue px-4 py-2 text-xs font-bold hover:bg-linkedin-blue hover:text-white transition"
        >
          Open Applications Hub →
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading starred jobs...
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">No starred jobs yet.</p>
          <p className="text-xs text-slate-500">
            Click the Star icon on any role in Discover or AI Recommended to keep track of deadlines.
          </p>
          <Link
            to="/jobs"
            className="inline-flex rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white"
          >
            Discover Jobs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
            const ai = job.aiEvaluation;
            const theme = scoreBadgeTheme(ai?.shortlistScore || 0);
            const submitted = job.application && job.application.status !== 'incomplete';

            return (
              <div
                key={job._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                        style={{ backgroundColor: job.companyLogoBg || '#0A66C2' }}
                      >
                        {job.companyLogoText}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-slate-900">{job.title}</h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {job.company} · {job.location} ({job.workMode}) · {job.salaryLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUnstar(job._id)}
                      className="p-2 rounded-xl bg-amber-50 text-amber-500 hover:bg-amber-100 transition"
                      title="Unstar"
                    >
                      <Star className="w-4 h-4 fill-amber-400" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {ai && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border tabular-nums ${theme.pill}`}
                      >
                        <Sparkles className="w-3 h-3" /> {ai.shortlistScore}% Shortlist · {ai.placementScore}% Placement
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums border ${
                        job.hoursRemaining <= 48
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <Clock className="w-3 h-3" /> {formatHoursRemaining(job.hoursRemaining)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  {submitted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 capitalize">
                      <CheckCircle2 className="w-4 h-4" /> Applied ({job.application.status.replace('_', ' ')})
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={applyingId === job._id}
                      onClick={() => handleOneClick(job._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white hover:bg-linkedin-blueDark transition disabled:opacity-60"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {applyingId === job._id
                        ? 'Submitting...'
                        : job.application?.status === 'incomplete'
                          ? '1-Click Finish Draft'
                          : '1-Click Apply'}
                    </button>
                  )}

                  <Link to="/jobs" className="text-xs font-semibold text-slate-500 hover:text-slate-900">
                    Inspect role
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
