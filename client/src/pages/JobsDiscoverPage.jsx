import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, Clock, Zap } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/jobs/JobCard';
import JobDetailPanel from '../components/jobs/JobDetailPanel';
import AiMatchBreakdownModal from '../components/jobs/AiMatchBreakdownModal';
import ApplicationDrawer from '../components/jobs/ApplicationDrawer';

export default function JobsDiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, toggleStar, pushToast, refreshMe, openAuthModal } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [aiModalJob, setAiModalJob] = useState(null);
  const [drawerState, setDrawerState] = useState({ open: false, job: null, draft: null });

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    workMode: 'All',
    experienceLevel: 'All',
    easyApply: false,
    endingSoon: false,
    sort: 'ai_match'
  });

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    setFilters((prev) => (prev.q !== qParam ? { ...prev, q: qParam } : prev));
  }, [searchParams]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getJobs({
        q: filters.q,
        workMode: filters.workMode,
        experienceLevel: filters.experienceLevel,
        easyApply: filters.easyApply ? 'true' : '',
        endingSoon: filters.endingSoon ? 'true' : '',
        sort: filters.sort
      });
      setJobs(data.jobs || []);
      setSelectedJob((prev) => {
        if (!data.jobs?.length) return null;
        if (prev) {
          const updated = data.jobs.find((j) => j._id === prev._id);
          if (updated) return updated;
        }
        return data.jobs[0];
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setLoading(false);
    }
  }, [filters, pushToast, user?._id]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleToggleStar = async (jobId) => {
    if (!user) {
      openAuthModal('register');
      pushToast({ tone: 'blue', title: 'Sign in or create an account to star jobs' });
      return;
    }
    const starred = await toggleStar(jobId);
    setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isStarred: starred } : j)));
    setSelectedJob((prev) => (prev && prev._id === jobId ? { ...prev, isStarred: starred } : prev));
  };

  const handleOneClickApply = async (jobId) => {
    if (!user) {
      openAuthModal('register');
      pushToast({ tone: 'blue', title: 'Create an account or sign in to apply in 1 click' });
      return;
    }
    setApplyingId(jobId);
    try {
      const res = await api.oneClickComplete(jobId);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: res.message || 'Application submitted in 1 click!',
        message: 'Track live recruiter updates in Applications Hub.'
      });
      await fetchJobs();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setApplyingId(null);
    }
  };

  const handleOpenDraft = async (job) => {
    if (!user) {
      openAuthModal('register');
      pushToast({ tone: 'blue', title: 'Create an account or sign in to save drafts or apply' });
      return;
    }
    let existingDraft = null;
    if (job.application?.status === 'incomplete') {
      const hub = await api.getApplicationsHub().catch(() => null);
      existingDraft = hub?.incomplete?.find((a) => a.job?._id === job._id) || null;
    }
    setDrawerState({ open: true, job, draft: existingDraft });
  };

  return (
    <div className="space-y-5">
      {!user && (
        <div className="rounded-2xl bg-gradient-to-r from-linkedin-blueSoft via-white to-emerald-50/70 border border-linkedin-blue/20 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-700">
            <strong className="text-slate-900">Unlock personalized AI Shortlist Scores & 1-Click Apply:</strong>{' '}
            Create your candidate profile and upload your resume to rank jobs by shortlist and placement odds.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="rounded-xl bg-linkedin-blue px-3.5 py-1.5 text-xs font-bold text-white hover:bg-linkedin-blueDark"
            >
              Create Account
            </button>
          </div>
        </div>
      )}
      {/* Focused Search & Filter Bar (Zero Ad Clutter) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => {
                const val = e.target.value;
                setFilters((f) => ({ ...f, q: val }));
                if (val) setSearchParams({ q: val });
                else setSearchParams({});
              }}
              placeholder="Filter by role, company, or skill (e.g., MERN, React, Razorpay)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2 text-sm focus:bg-white focus:border-linkedin-blue focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filters.workMode}
              onChange={(e) => setFilters((f) => ({ ...f, workMode: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-linkedin-blue focus:outline-none"
            >
              <option value="All">Work Mode: All</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>

            <select
              value={filters.experienceLevel}
              onChange={(e) => setFilters((f) => ({ ...f, experienceLevel: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-linkedin-blue focus:outline-none"
            >
              <option value="All">Level: All</option>
              <option value="Entry">Entry</option>
              <option value="Mid-Level">Mid-Level</option>
              <option value="Senior">Senior</option>
            </select>

            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, easyApply: !f.easyApply }))}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                filters.easyApply
                  ? 'bg-linkedin-blue text-white border-linkedin-blue'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> 1-Click Apply
            </button>

            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, endingSoon: !f.endingSoon }))}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                filters.endingSoon
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Ending Soon
            </button>

            <div className="flex items-center gap-1.5 pl-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-linkedin-blue focus:outline-none"
              >
                <option value="ai_match">Sort: AI Shortlist Fit</option>
                <option value="placement">Sort: Placement Odds</option>
                <option value="deadline">Sort: Earliest Deadline</option>
                <option value="salary">Sort: Highest Salary</option>
                <option value="recent">Sort: Most Recent</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-linkedin-blue" />
            Showing <strong className="text-slate-800">{jobs.length}</strong> verified roles ranked cleanly without promoted spam
          </span>
          {(filters.q || filters.workMode !== 'All' || filters.experienceLevel !== 'All' || filters.easyApply || filters.endingSoon) && (
            <button
              type="button"
              onClick={() => {
                setSearchParams({});
                setFilters({ q: '', workMode: 'All', experienceLevel: 'All', easyApply: false, endingSoon: false, sort: 'ai_match' });
              }}
              className="text-linkedin-blue font-semibold hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Master-Detail Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-3 lg:max-h-[calc(100vh-230px)] lg:overflow-y-auto thin-scroll lg:pr-1">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              Evaluating jobs against your Resume & LinkedIn Experiences...
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No roles match those filters. Try clearing one filter.
            </div>
          ) : (
            jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                selected={selectedJob?._id === job._id}
                onSelect={setSelectedJob}
                onToggleStar={handleToggleStar}
              />
            ))
          )}
        </div>

        <div className="lg:col-span-7 lg:sticky lg:top-[132px] lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto thin-scroll">
          <JobDetailPanel
            job={selectedJob}
            onToggleStar={handleToggleStar}
            onOneClickApply={handleOneClickApply}
            onOpenDraftModal={handleOpenDraft}
            onInspectAi={setAiModalJob}
            applyingId={applyingId}
          />
        </div>
      </div>

      <AiMatchBreakdownModal job={aiModalJob} onClose={() => setAiModalJob(null)} />
      <ApplicationDrawer
        job={drawerState.open ? drawerState.job : null}
        existingDraft={drawerState.draft}
        onClose={() => setDrawerState({ open: false, job: null, draft: null })}
        onCompleted={fetchJobs}
      />
    </div>
  );
}
