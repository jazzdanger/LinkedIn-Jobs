import React, { useEffect, useState } from 'react';
import { X, Zap, Save, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function ApplicationDrawer({ job, existingDraft = null, onClose, onCompleted }) {
  const { user, refreshMe, pushToast } = useAuth();
  const [step, setStep] = useState(existingDraft?.currentStep || 1);
  const [answers, setAnswers] = useState(existingDraft?.draftAnswers || {});
  const [coverNote, setCoverNote] = useState(existingDraft?.coverNote || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAnswers(existingDraft?.draftAnswers || {});
    setCoverNote(existingDraft?.coverNote || '');
    setStep(existingDraft?.currentStep || 1);
  }, [job?._id, existingDraft]);

  if (!job) return null;

  const questions = job.applicationQuestions || [];

  const handleSaveDraft = async () => {
    setBusy(true);
    try {
      await api.saveApplicationDraft(job._id, {
        draftAnswers: answers,
        coverNote,
        currentStep: step
      });
      await refreshMe();
      pushToast({
        tone: 'blue',
        title: 'Saved to Incomplete Applications',
        message: `${job.title} draft saved — finish anytime in 1 click.`
      });
      onCompleted?.('draft');
      onClose();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleOneClickSubmit = async () => {
    setBusy(true);
    try {
      const res = await api.oneClickComplete(job._id, { answers, coverNote });
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: res.message || `Applied to ${job.company}!`,
        message: 'Now tracking live status inside Applications Hub.'
      });
      onCompleted?.('submitted');
      onClose();
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleAutoFillPreview = () => {
    const prefs = user?.jobPreferences || {};
    const next = { ...answers };
    for (const q of questions) {
      if (next[q.id]) continue;
      if (q.autofillKey === 'yearsExperience') next[q.id] = '3.5 years';
      else if (q.autofillKey === 'workAuthorization')
        next[q.id] = prefs.workAuthorization || 'Authorized to work without sponsorship';
      else if (q.autofillKey === 'noticePeriod') next[q.id] = prefs.noticePeriod || '30 days';
      else if (q.autofillKey === 'expectedSalary') {
        const minL = prefs.minSalary ? Math.round(prefs.minSalary / 100000) : 18;
        next[q.id] = `₹${minL}L – ₹${minL + 6}L / yr`;
      } else if (q.autofillKey === 'primaryStackSummary') {
        next[q.id] = `${(user?.skills || []).slice(0, 4).join(', ')} — ${user?.headline || ''}`;
      } else if (q.options?.length) {
        next[q.id] = q.options[0];
      }
    }
    setAnswers(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-linkedin-blue">
              Smart Application • Step {step} of 3
            </span>
            <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
              {job.title} · {job.company}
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

        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-100">
          <div
            className="h-full bg-linkedin-blue transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  LinkedIn Candidate Snapshot
                </p>
                <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-600 mt-0.5">{user?.headline}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span>{user?.email}</span>
                  <span>•</span>
                  <span>{user?.jobPreferences?.phone || '+91 98765 43210'}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 flex items-start gap-3">
                <FileText className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-emerald-900">
                    Attached Resume: {user?.resume?.fileName || 'Resume_2026.pdf'}
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    {user?.resume?.parsedSkills?.length || 0} relevant skills verified for ATS screening.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Screening Questions
                </p>
                <button
                  type="button"
                  onClick={handleAutoFillPreview}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-linkedin-blue hover:underline"
                >
                  <Zap className="w-3.5 h-3.5" /> Auto-fill from Profile
                </button>
              </div>

              {questions.map((q) => (
                <div key={q.id}>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    {q.label}
                  </label>
                  {q.type === 'select' && q.options?.length ? (
                    <select
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-linkedin-blue focus:outline-none"
                    >
                      <option value="">Select an option...</option>
                      {q.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Enter response or leave blank for 1-Click Autofill"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-linkedin-blue focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Optional Note to Hiring Team
                </label>
                <textarea
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder={`Highlight why your experience fits ${job.title} at ${job.company}...`}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-linkedin-blue focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Ready to Submit
                </p>
                <p className="text-xs text-slate-600">
                  Any unanswered screening fields will automatically populate from your verified LinkedIn preferences.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            <Save className="w-3.5 h-3.5" /> Save & Finish Later
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-semibold text-white hover:bg-linkedin-blueDark transition"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={handleOneClickSubmit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
              >
                <Zap className="w-3.5 h-3.5" /> {busy ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
