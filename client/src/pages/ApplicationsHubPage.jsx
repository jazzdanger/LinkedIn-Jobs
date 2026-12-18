import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlarmClock,
  CheckCircle2,
  Compass,
  FileWarning,
  Layers,
  Radio,
  Sparkles
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LiveStatusTracker from '../components/applications/LiveStatusTracker';
import IncompleteAppCard from '../components/applications/IncompleteAppCard';
import EndingStarredCard from '../components/applications/EndingStarredCard';
import ApplicationDrawer from '../components/jobs/ApplicationDrawer';

export default function ApplicationsHubPage() {
  const { lastLiveEvent, toggleStar, pushToast, refreshMe } = useAuth();
  const [hub, setHub] = useState({
    active: [],
    incomplete: [],
    starredEndingSoon: [],
    stats: {
      activeCount: 0,
      shortlistedOrBetter: 0,
      incompleteCount: 0,
      starredEndingCount: 0,
      avgShortlistFit: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [sectionFilter, setSectionFilter] = useState('all'); // all | active | incomplete | ending
  const [busyJobId, setBusyJobId] = useState(null);
  const [simulatingId, setSimulatingId] = useState(null);
  const [reviewDrawer, setReviewDrawer] = useState({ open: false, job: null, draft: null });

  const loadHub = useCallback(async () => {
    try {
      const data = await api.getApplicationsHub();
      setHub(data);
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    loadHub();
  }, [loadHub, lastLiveEvent]);

  const handleOneClickComplete = async (jobId) => {
    setBusyJobId(jobId);
    try {
      const res = await api.oneClickComplete(jobId);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: res.message || 'Application completed in 1 click!',
        message: 'Moved into Current Applied Jobs with live tracking.'
      });
      await loadHub();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setBusyJobId(null);
    }
  };

  const handleSimulateUpdate = async (appId) => {
    setSimulatingId(appId);
    try {
      const res = await api.simulateLiveUpdate(appId);
      await refreshMe();
      await loadHub();
      if (res.stage) {
        pushToast({
          tone: 'emerald',
          title: `Live Status: ${res.stage.label}`,
          message: res.stage.activity
        });
      }
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setSimulatingId(null);
    }
  };

  const handleDeleteApp = async (appId, title) => {
    try {
      await api.deleteApplication(appId);
      await refreshMe();
      pushToast({ tone: 'slate', title: `Removed ${title}` });
      await loadHub();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleUnstar = async (jobId) => {
    await toggleStar(jobId);
    await loadHub();
  };

  const { stats, active, incomplete, starredEndingSoon } = hub;

  return (
    <div className="space-y-6">
      {/* Header + Live Pipeline KPI Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Application Sync Connected
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 mt-2">
              Applications Command Hub
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Track live recruiter pipeline status, finish incomplete drafts in 1 click, and beat deadlines on starred jobs.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Compass className="w-4 h-4 text-linkedin-blue" /> Browse More Jobs
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setSectionFilter('active')}
            className={`text-left rounded-xl border p-3.5 transition ${
              sectionFilter === 'active'
                ? 'border-linkedin-blue bg-linkedin-blueSoft/60'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/70'
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Current Applied
            </p>
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
              {stats.activeCount}
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              {stats.shortlistedOrBetter} shortlisted / interviewing
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter('incomplete')}
            className={`text-left rounded-xl border p-3.5 transition ${
              sectionFilter === 'incomplete'
                ? 'border-amber-400 bg-amber-50/70'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/70'
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Incomplete Drafts
            </p>
            <p className="font-display text-2xl font-extrabold text-amber-700 tabular-nums mt-1">
              {stats.incompleteCount}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">Ready for 1-click completion</p>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter('ending')}
            className={`text-left rounded-xl border p-3.5 transition ${
              sectionFilter === 'ending'
                ? 'border-rose-400 bg-rose-50/70'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/70'
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Starred Ending Soon
            </p>
            <p className="font-display text-2xl font-extrabold text-rose-600 tabular-nums mt-1">
              {stats.starredEndingCount}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">Closing within 96 hours</p>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter('all')}
            className="text-left rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:bg-slate-100/70 transition"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Avg Shortlist Fit
            </p>
            <p className="font-display text-2xl font-extrabold text-linkedin-blue tabular-nums mt-1">
              {stats.avgShortlistFit ? `${stats.avgShortlistFit}%` : '—'}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">Across active applications</p>
          </button>
        </div>

        {/* Section Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'all', label: 'Show All Sections' },
            { id: 'ending', label: `Starred Ending Soon (${starredEndingSoon.length})` },
            { id: 'incomplete', label: `Incomplete Applications (${incomplete.length})` },
            { id: 'active', label: `Live Applied Status (${active.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                sectionFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Loading your live applications hub...
        </div>
      ) : (
        <div className="space-y-8">
          {/* SECTION 1: Starred & Ending Soon */}
          {(sectionFilter === 'all' || sectionFilter === 'ending') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlarmClock className="w-5 h-5 text-rose-600" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Starred & Ending Soon
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-bold tabular-nums">
                    {starredEndingSoon.length}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  1-click complete before application window closes
                </span>
              </div>

              {starredEndingSoon.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                  No starred jobs are closing urgently right now. Star jobs in Discover or AI Matches to track deadlines here!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {starredEndingSoon.map((item) => (
                    <EndingStarredCard
                      key={item.job._id}
                      item={item}
                      onOneClickApply={handleOneClickComplete}
                      onUnstar={handleUnstar}
                      completingId={busyJobId}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 2: Incomplete Applications */}
          {(sectionFilter === 'all' || sectionFilter === 'incomplete') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileWarning className="w-5 h-5 text-amber-600" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Incomplete Applications (1-Click Finish)
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tabular-nums">
                    {incomplete.length}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  Autofills missing fields from your Resume & LinkedIn profile
                </span>
              </div>

              {incomplete.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Zero incomplete drafts — all started applications have been submitted!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {incomplete.map((app) => (
                    <IncompleteAppCard
                      key={app._id}
                      application={app}
                      onOneClickComplete={handleOneClickComplete}
                      onReviewDraft={(job, draft) => setReviewDrawer({ open: true, job, draft })}
                      onDiscard={handleDeleteApp}
                      completingId={busyJobId}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 3: Current Applied Jobs with Live Status */}
          {(sectionFilter === 'all' || sectionFilter === 'active') && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-linkedin-blue" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Current Applied Jobs — Live Status
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-linkedin-blue text-xs font-bold tabular-nums">
                    {active.length}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-linkedin-blue" />
                  Click "Simulate Live Update" on any row to watch SSE real-time pipeline progression
                </span>
              </div>

              {active.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  You haven’t submitted any applications yet. Check AI Recommended or Discover Jobs to apply in 1 click!
                </div>
              ) : (
                <div className="space-y-4">
                  {active.map((app) => (
                    <LiveStatusTracker
                      key={app._id}
                      application={app}
                      onSimulateUpdate={handleSimulateUpdate}
                      onWithdraw={handleDeleteApp}
                      simulatingId={simulatingId}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <ApplicationDrawer
        job={reviewDrawer.open ? reviewDrawer.job : null}
        existingDraft={reviewDrawer.draft}
        onClose={() => setReviewDrawer({ open: false, job: null, draft: null })}
        onCompleted={loadHub}
      />
    </div>
  );
}
