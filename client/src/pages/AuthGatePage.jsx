import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, Sparkles, UserPlus, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GoogleLoginButton from '../components/layout/GoogleLoginButton';

export default function AuthGatePage({ title = 'Sign in to access your workspace', description }) {
  const { openAuthModal } = useAuth();
  const [googleError, setGoogleError] = useState('');

  return (
    <div className="max-w-xl mx-auto mt-6 bg-white rounded-2xl border border-slate-200 shadow-card p-8 text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-linkedin-blueSoft text-linkedin-blue flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {description ||
            'Create an account or sign in to unlock personalized AI Shortlist & Placement recommendations, 1-Click Application Completion, live pipeline tracking, and resume matching.'}
        </p>
      </div>

      <div className="max-w-sm mx-auto space-y-3 pt-1">
        <GoogleLoginButton onError={setGoogleError} width={340} />

        {googleError && (
          <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            {googleError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="inline-flex items-center gap-2 rounded-xl bg-linkedin-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-linkedin-blueDark transition shadow-sm"
          >
            <UserPlus className="w-4 h-4" /> Create Candidate Account
          </button>

          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <LogIn className="w-4 h-4" /> Sign In
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
        <Link to="/jobs" className="inline-flex items-center gap-1 font-semibold text-linkedin-blue hover:underline">
          <Compass className="w-3.5 h-3.5" /> Browse Public Job Listings
        </Link>
        <span>•</span>
        <span className="inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Instant AI Scoring once signed in
        </span>
      </div>
    </div>
  );
}
