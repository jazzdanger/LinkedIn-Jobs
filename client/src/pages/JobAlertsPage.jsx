import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function JobAlertsPage() {
  const { user, setUser, refreshMe, pushToast } = useAuth();
  const [prefs, setPrefs] = useState({
    targetTitlesText: '',
    workModes: ['Remote', 'Hybrid'],
    preferredLocationsText: '',
    minSalary: 1800000,
    noticePeriod: '30 days',
    workAuthorization: 'Authorized to work without sponsorship',
    phone: '',
    portfolioUrl: '',
    alertsEnabled: true,
    alertFrequency: 'Instant for 85%+ Shortlist Fit',
    minAiMatchAlert: 80
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const jp = user?.jobPreferences;
    if (jp) {
      setPrefs({
        targetTitlesText: (jp.targetTitles || []).join(', '),
        workModes: jp.workModes || ['Remote', 'Hybrid'],
        preferredLocationsText: (jp.preferredLocations || []).join(', '),
        minSalary: jp.minSalary || 1800000,
        noticePeriod: jp.noticePeriod || '30 days',
        workAuthorization: jp.workAuthorization || 'Authorized to work without sponsorship',
        phone: jp.phone || '',
        portfolioUrl: jp.portfolioUrl || '',
        alertsEnabled: jp.alertsEnabled !== false,
        alertFrequency: jp.alertFrequency || 'Instant for 85%+ Shortlist Fit',
        minAiMatchAlert: jp.minAiMatchAlert || 80
      });
    }
  }, [user]);

  const toggleWorkMode = (mode) => {
    setPrefs((p) => {
      const exists = p.workModes.includes(mode);
      return {
        ...p,
        workModes: exists ? p.workModes.filter((m) => m !== mode) : [...p.workModes, mode]
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        targetTitles: prefs.targetTitlesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        workModes: prefs.workModes,
        preferredLocations: prefs.preferredLocationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        minSalary: Number(prefs.minSalary) || 1200000,
        noticePeriod: prefs.noticePeriod,
        workAuthorization: prefs.workAuthorization,
        phone: prefs.phone,
        portfolioUrl: prefs.portfolioUrl,
        alertsEnabled: prefs.alertsEnabled,
        alertFrequency: prefs.alertFrequency,
        minAiMatchAlert: Number(prefs.minAiMatchAlert) || 80
      };
      const res = await api.updateProfile({ jobPreferences: payload });
      setUser(res.user);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: 'Preferences & 1-Click Autofill Saved',
        message: 'Saved to MongoDB — AI Recommendations and 1-Click Complete updated.'
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <BellRing className="w-6 h-6 text-linkedin-blue" /> Job Alerts & 1-Click Autofill Preferences
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Moved out of the main job search feed into its own focused subpage. Configure target roles, alert thresholds, and default 1-Click Apply answers.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Target Role & Match Criteria */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-linkedin-blue" /> AI Target & Alert Rules
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Job Titles (comma separated)
              </label>
              <input
                value={prefs.targetTitlesText}
                onChange={(e) => setPrefs((p) => ({ ...p, targetTitlesText: e.target.value }))}
                placeholder="Full Stack Engineer, Frontend Engineer, MERN Developer"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-linkedin-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Work Modes
              </label>
              <div className="flex flex-wrap gap-2">
                {['Remote', 'Hybrid', 'Onsite'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleWorkMode(m)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      prefs.workModes.includes(m)
                        ? 'bg-linkedin-blue text-white border-linkedin-blue'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Locations
              </label>
              <input
                value={prefs.preferredLocationsText}
                onChange={(e) => setPrefs((p) => ({ ...p, preferredLocationsText: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-linkedin-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Minimum Annual Compensation (INR)
              </label>
              <input
                type="number"
                step={100000}
                value={prefs.minSalary}
                onChange={(e) => setPrefs((p) => ({ ...p, minSalary: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-linkedin-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alert Cadence
              </label>
              <select
                value={prefs.alertFrequency}
                onChange={(e) => setPrefs((p) => ({ ...p, alertFrequency: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white focus:border-linkedin-blue focus:outline-none"
              >
                <option>Instant for 85%+ Shortlist Fit</option>
                <option>Daily Digest</option>
                <option>Weekly Curated Summary</option>
              </select>
            </div>
          </div>
        </div>

        {/* 1-Click Complete Defaults */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> 1-Click Application Autofill Profile
          </h2>
          <p className="text-xs text-slate-500">
            Used automatically whenever you click <strong>1-Click Complete</strong> on Incomplete or Starred Ending Soon jobs.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Period</label>
              <select
                value={prefs.noticePeriod}
                onChange={(e) => setPrefs((p) => ({ ...p, noticePeriod: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
              >
                <option>Immediate</option>
                <option>15 days</option>
                <option>30 days</option>
                <option>60 days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work Authorization</label>
              <input
                value={prefs.workAuthorization}
                onChange={(e) => setPrefs((p) => ({ ...p, workAuthorization: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                value={prefs.phone}
                onChange={(e) => setPrefs((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub / Portfolio URL</label>
              <input
                value={prefs.portfolioUrl}
                onChange={(e) => setPrefs((p) => ({ ...p, portfolioUrl: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-linkedin-blue px-5 py-2.5 text-xs font-bold text-white hover:bg-linkedin-blueDark transition disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
