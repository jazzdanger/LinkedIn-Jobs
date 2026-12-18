import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Database,
  Download,
  FileText,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeDate } from '../utils/formatters';

function formatBytes(bytes = 0) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeProfilePage() {
  const { user, setUser, refreshMe, pushToast } = useAuth();
  const [totalYears, setTotalYears] = useState(0);
  const [savedResumes, setSavedResumes] = useState([]);
  const [resumeText, setResumeText] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [headline, setHeadline] = useState('');
  const [about, setAbout] = useState('');
  const [uploading, setUploading] = useState(false);
  const [savingResume, setSavingResume] = useState(false);
  const [savingSummary, setSavingSummary] = useState(false);
  const [savedResumeSnapshot, setSavedResumeSnapshot] = useState('');
  const [savedSummarySnapshot, setSavedSummarySnapshot] = useState({ headline: '', about: '' });
  const [showExpForm, setShowExpForm] = useState(false);
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduForm, setEduForm] = useState({ school: '', degree: '', field: '', startYear: '', endYear: '' });
  const [expForm, setExpForm] = useState({
    title: '',
    company: '',
    location: '',
    startDate: '2024-01',
    endDate: 'Present',
    current: true,
    description: '',
    skillsText: ''
  });

  useEffect(() => {
    let active = true;
    api
      .getProfile()
      .then((res) => {
        if (!active || !res.user) return;
        const raw = res.user.resume?.rawText || '';
        const hl = res.user.headline || '';
        const ab = res.user.about || '';
        setSavedResumeSnapshot(raw);
        setSavedSummarySnapshot({ headline: hl, about: ab });
        setUser(res.user);
        setSavedResumes(res.resumes || []);
        setResumeText(raw);
        setHeadline(hl);
        setAbout(ab);
        setTotalYears(res.totalExperienceYears || 0);
      })
      .catch((err) => {
        if (active) pushToast({ tone: 'slate', title: err.message });
      });
    return () => {
      active = false;
    };
  }, [user?._id, setUser, pushToast]);

  const handleSaveResumeText = async () => {
    if (!resumeText.trim()) {
      pushToast({ tone: 'slate', title: 'Resume content cannot be empty' });
      return;
    }
    setSavingResume(true);
    try {
      const res = await api.updateResumeText({ rawText: resumeText, mergeSkills: true });
      setSavedResumeSnapshot(resumeText);
      setUser(res.user);
      setSavedResumes(res.resumes || []);
      setTotalYears(res.totalExperienceYears || 0);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: 'Resume Saved to MongoDB',
        message: `${res.user.resume?.parsedSkills?.length || 0} skills detected & jobs re-scored.`
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setSavingResume(false);
    }
  };

  const handleSaveHeadline = async () => {
    setSavingSummary(true);
    try {
      const res = await api.updateProfile({ headline, about });
      setSavedSummarySnapshot({ headline, about });
      setUser(res.user);
      pushToast({ tone: 'emerald', title: 'LinkedIn summary saved to MongoDB' });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setSavingSummary(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('mergeSkills', 'true');
      const res = await api.uploadResume(formData);
      const raw = res.user.resume?.rawText || '';
      setSavedResumeSnapshot(raw);
      setUser(res.user);
      setSavedResumes(res.resumes || []);
      setResumeText(raw);
      setTotalYears(res.totalExperienceYears || 0);
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: `Saved ${file.name} to MongoDB`,
        message: 'AI Shortlist & Placement recommendations recalculated!'
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleActivateResume = async (resumeId) => {
    try {
      const res = await api.activateResume(resumeId);
      const raw = res.user.resume?.rawText || '';
      setSavedResumeSnapshot(raw);
      setUser(res.user);
      setSavedResumes(res.resumes || []);
      setResumeText(raw);
      setTotalYears(res.totalExperienceYears || 0);
      await refreshMe();
      pushToast({ tone: 'emerald', title: res.message || 'Active resume switched' });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleDownloadResume = async (resumeId, fileName) => {
    try {
      await api.downloadResume(resumeId, fileName);
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      const res = await api.deleteResume(resumeId);
      const raw = res.user?.resume?.rawText || '';
      setSavedResumeSnapshot(raw);
      setUser(res.user);
      setSavedResumes(res.resumes || []);
      setResumeText(raw);
      setTotalYears(res.totalExperienceYears || 0);
      await refreshMe();
      pushToast({ tone: 'slate', title: 'Deleted saved resume from MongoDB' });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    try {
      const res = await api.addEducation(eduForm);
      setUser((prev) => (prev ? { ...prev, education: res.education } : prev));
      setShowEduForm(false);
      setEduForm({ school: '', degree: '', field: '', startYear: '', endYear: '' });
      pushToast({ tone: 'emerald', title: 'Education saved to MongoDB' });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleDeleteEducation = async (id) => {
    const res = await api.deleteEducation(id);
    setUser((prev) => (prev ? { ...prev, education: res.education } : prev));
  };

  const parseSkillTokens = (input = '') =>
    input
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const pendingSkillTokens = parseSkillTokens(newSkill);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    const tokens = parseSkillTokens(newSkill);
    if (tokens.length === 0) return;

    const currentSkills = user?.skills || [];
    const seen = new Set(currentSkills.map((s) => s.toLowerCase()));
    const added = [];

    for (const token of tokens) {
      const key = token.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        added.push(token);
      }
    }

    if (added.length === 0) {
      setNewSkill('');
      pushToast({ tone: 'slate', title: 'Entered skills are already saved in your profile' });
      return;
    }

    try {
      const updated = [...currentSkills, ...added];
      const res = await api.updateProfile({ skills: updated });
      setUser(res.user);
      setNewSkill('');
      await refreshMe();
      pushToast({
        tone: 'emerald',
        title: added.length === 1 ? `Added skill: ${added[0]}` : `Added ${added.length} skills to MongoDB`,
        message: added.length > 1 ? added.join(', ') : 'AI job match scores updated.'
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleRemoveSkill = async (skill) => {
    const updated = (user?.skills || []).filter((s) => s !== skill);
    const res = await api.updateProfile({ skills: updated });
    setUser(res.user);
    await refreshMe();
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    try {
      const skillsUsed = expForm.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.addExperience({
        ...expForm,
        skillsUsed
      });
      setUser((prev) => (prev ? { ...prev, experiences: res.experiences } : prev));
      setTotalYears(res.totalExperienceYears || 0);
      setShowExpForm(false);
      setExpForm({
        title: '',
        company: '',
        location: '',
        startDate: '2024-01',
        endDate: 'Present',
        current: true,
        description: '',
        skillsText: ''
      });
      pushToast({
        tone: 'emerald',
        title: 'LinkedIn Experience Added',
        message: 'AI Shortlist scores updated automatically.'
      });
    } catch (err) {
      pushToast({ tone: 'slate', title: err.message });
    }
  };

  const handleDeleteExperience = async (id) => {
    const res = await api.deleteExperience(id);
    setUser((prev) => (prev ? { ...prev, experiences: res.experiences } : prev));
    setTotalYears(res.totalExperienceYears || 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Resume & LinkedIn Experiences
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Changes here immediately update your{' '}
            <strong className="text-slate-800">AI Shortlist & Placement scores</strong> and power{' '}
            <strong className="text-slate-800">1-Click Complete</strong> autofill.
          </p>
        </div>

        <Link
          to="/jobs/ai-matches"
          className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-linkedin-blueDark transition"
        >
          <Sparkles className="w-4 h-4" /> See Updated AI Matches
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Resume Upload & Live Text Editor */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-linkedin-blueSoft text-linkedin-blue flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">Resume Parser & MongoDB Storage</h2>
                  <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                    <span>
                      Active file:{' '}
                      <span className="font-semibold text-slate-700">
                        {user?.resume?.fileName || 'No resume uploaded yet'}
                      </span>
                    </span>
                    {user?.resume?.activeResumeId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        <Database className="w-2.5 h-2.5" /> Saved in MongoDB ({formatBytes(user.resume.fileSize)})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Parsing...' : 'Upload PDF/DOCX/TXT'}
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Parsed Resume Content
              </label>
              <textarea
                rows={11}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste or type your resume content, then click Save Resume to MongoDB..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs font-mono leading-relaxed text-slate-800 focus:bg-white focus:border-linkedin-blue focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                Detected <strong className="text-slate-900">{user?.resume?.parsedSkills?.length || 0}</strong> skills &{' '}
                <strong className="text-slate-900">{totalYears}</strong> yrs experience
                {resumeText !== savedResumeSnapshot && (
                  <span className="ml-2 text-amber-600 font-semibold">(Unsaved changes)</span>
                )}
              </div>
              <button
                type="button"
                disabled={savingResume}
                onClick={handleSaveResumeText}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-linkedin-blue transition disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {savingResume ? 'Saving...' : 'Save Resume to MongoDB'}
              </button>
            </div>

            {user?.resume?.parsedHighlights?.length > 0 && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  AI-Extracted Impact Highlights
                </p>
                {user.resume.parsedHighlights.slice(0, 3).map((hl, idx) => (
                  <p key={idx} className="text-xs text-emerald-900">
                    • {hl}
                  </p>
                ))}
              </div>
            )}

            {savedResumes.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-linkedin-blue" /> Saved Resume Files in MongoDB ({savedResumes.length})
                </p>
                <div className="space-y-2">
                  {savedResumes.map((r) => (
                    <div
                      key={r._id}
                      className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                        r.isActive ? 'border-linkedin-blue/40 bg-linkedin-blueSoft/40' : 'border-slate-200 bg-slate-50/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900 truncate max-w-[200px]">{r.fileName}</p>
                          {r.isActive && (
                            <span className="px-2 py-0.5 rounded-full bg-linkedin-blue text-white text-[10px] font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {formatBytes(r.fileSize)} · {r.parsedSkills?.length || 0} skills · Saved {formatRelativeDate(r.updatedAt || r.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!r.isActive && (
                          <button
                            type="button"
                            onClick={() => handleActivateResume(r._id)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadResume(r._id, r.fileName)}
                          title="Download saved file from MongoDB"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-linkedin-blue hover:border-linkedin-blue/40"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteResume(r._id)}
                          title="Delete saved resume"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Skills Manager */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">
                Resume & LinkedIn Skills
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter one or multiple skills separated by commas to save them all at once.
              </p>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g., React, Node.js, MongoDB, Docker, GraphQL..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-linkedin-blue focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white hover:bg-linkedin-blueDark shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  {pendingSkillTokens.length > 1 ? `Add (${pendingSkillTokens.length})` : 'Add'}
                </button>
              </div>
              {pendingSkillTokens.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span>Ready to add:</span>
                  {pendingSkillTokens.map((tok, i) => (
                    <span
                      key={`${tok}-${i}`}
                      className="px-2 py-0.5 rounded-md bg-linkedin-blueSoft text-linkedin-blue font-semibold"
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              )}
            </form>

            <div className="flex flex-wrap gap-2">
              {(user?.skills || []).map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Remove skill"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: LinkedIn Profile Summary & Experiences */}
        <div className="lg:col-span-6 space-y-5">
          {/* Headline & About */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900">LinkedIn Headline & Summary</h2>
              {(headline !== savedSummarySnapshot.headline || about !== savedSummarySnapshot.about) && (
                <span className="text-[11px] font-semibold text-amber-600">Unsaved changes</span>
              )}
            </div>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium focus:border-linkedin-blue focus:outline-none"
            />
            <textarea
              rows={3}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Write a brief summary of your background and impact..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed focus:border-linkedin-blue focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingSummary}
                onClick={handleSaveHeadline}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {savingSummary ? 'Saving...' : 'Save Headline & About'}
              </button>
            </div>
          </div>

          {/* Experiences List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-linkedin-blue" />
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    LinkedIn Experiences ({totalYears} yrs)
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExpForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-linkedin-blueSoft text-linkedin-blue px-3 py-1.5 text-xs font-bold hover:bg-linkedin-blue hover:text-white transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>

            {showExpForm && (
              <form
                onSubmit={handleAddExperience}
                className="rounded-2xl border border-linkedin-blue/25 bg-linkedin-blueSoft/40 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={expForm.title}
                    onChange={(e) => setExpForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Role Title (e.g., Senior React Developer)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={expForm.company}
                    onChange={(e) => setExpForm((f) => ({ ...f, company: e.target.value }))}
                    placeholder="Company"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={expForm.startDate}
                    onChange={(e) => setExpForm((f) => ({ ...f, startDate: e.target.value }))}
                    placeholder="Start (YYYY-MM)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={expForm.current ? 'Present' : expForm.endDate}
                    disabled={expForm.current}
                    onChange={(e) => setExpForm((f) => ({ ...f, endDate: e.target.value }))}
                    placeholder="End (YYYY-MM)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs disabled:bg-slate-100"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={expForm.current}
                    onChange={(e) => setExpForm((f) => ({ ...f, current: e.target.checked }))}
                  />
                  I currently work here
                </label>
                <textarea
                  rows={2}
                  value={expForm.description}
                  onChange={(e) => setExpForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Impact & deliverables (quantified metrics boost AI score)..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
                />
                <input
                  value={expForm.skillsText}
                  onChange={(e) => setExpForm((f) => ({ ...f, skillsText: e.target.value }))}
                  placeholder="Skills used (comma separated: React, Docker, AWS)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowExpForm(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-linkedin-blue px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Save Role
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {(user?.experiences || []).map((exp) => (
                <div key={exp._id} className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-sm text-slate-900">{exp.title}</h3>
                      <p className="text-xs font-medium text-slate-700">
                        {exp.company} · {exp.location}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExperience(exp._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {exp.description && (
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">{exp.description}</p>
                  )}
                  {exp.skillsUsed?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {exp.skillsUsed.map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-700"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-slate-700" />
                <h2 className="font-display font-bold text-base text-slate-900">Education</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEduForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold hover:bg-slate-200 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Education
              </button>
            </div>

            {showEduForm && (
              <form
                onSubmit={handleAddEducation}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={eduForm.school}
                    onChange={(e) => setEduForm((f) => ({ ...f, school: e.target.value }))}
                    placeholder="School / University"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={eduForm.degree}
                    onChange={(e) => setEduForm((f) => ({ ...f, degree: e.target.value }))}
                    placeholder="Degree (e.g., B.Tech)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={eduForm.field}
                    onChange={(e) => setEduForm((f) => ({ ...f, field: e.target.value }))}
                    placeholder="Field of Study"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      value={eduForm.startYear}
                      onChange={(e) => setEduForm((f) => ({ ...f, startYear: e.target.value }))}
                      placeholder="Start (2020)"
                      className="w-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={eduForm.endYear}
                      onChange={(e) => setEduForm((f) => ({ ...f, endYear: e.target.value }))}
                      placeholder="End (2024)"
                      className="w-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEduForm(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-linkedin-blue px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Save Education
                  </button>
                </div>
              </form>
            )}

            {(user?.education || []).length === 0 ? (
              <p className="text-xs text-slate-500">No education entries added yet.</p>
            ) : (
              (user?.education || []).map((edu) => (
                <div key={edu._id} className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{edu.school}</p>
                    <p className="text-xs text-slate-600">
                      {edu.degree}
                      {edu.field ? ` — ${edu.field}` : ''}
                      {(edu.startYear || edu.endYear) ? ` (${edu.startYear}–${edu.endYear})` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEducation(edu._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
