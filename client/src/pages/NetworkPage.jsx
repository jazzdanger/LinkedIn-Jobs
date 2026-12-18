import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NetworkPage() {
  const { user } = useAuth();
  const connections = user?.connections || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-linkedin-blue" /> Network & Referral Signals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            1st-degree connections at hiring companies boost your AI Shortlist & Placement scores automatically.
          </p>
        </div>
        <Link
          to="/jobs/ai-matches"
          className="inline-flex items-center gap-1.5 rounded-xl bg-linkedin-blue px-4 py-2 text-xs font-bold text-white"
        >
          <Sparkles className="w-3.5 h-3.5" /> View Referral-Boosted Jobs
        </Link>
      </div>

      {connections.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No 1st-degree connections added yet</p>
          <p className="text-xs text-slate-500">
            Browse open roles in Discover Jobs or update your Resume & LinkedIn Experiences to maximize AI Shortlist scores.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {connections.map((conn) => (
            <div
              key={conn._id || conn.name}
              className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-800 to-linkedin-blue text-white font-display font-bold flex items-center justify-center">
                  {conn.avatarInitials}
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900">{conn.name}</h3>
                  <p className="text-xs text-slate-600">
                    {conn.title} at <strong>{conn.company}</strong>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{conn.mutualCount} mutual connections</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                {conn.canRefer && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Can Refer
                  </span>
                )}
                <Link
                  to={`/jobs?q=${encodeURIComponent(conn.company)}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-linkedin-blue hover:underline"
                >
                  Open Roles <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
