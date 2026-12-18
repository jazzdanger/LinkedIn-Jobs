import React from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Info, X } from 'lucide-react';
import TopNavbar from './TopNavbar';
import JobsSubNav from './JobsSubNav';
import AuthModal from './AuthModal';
import { useAuth } from '../../context/AuthContext';

export default function AppShell({ children }) {
  const { toasts, dismissToast, authModalOpen, authModalMode, openAuthModal, closeAuthModal } = useAuth();
  const location = useLocation();

  const showJobsSubNav = location.pathname === '/' || location.pathname.startsWith('/jobs');

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F2EE]">
      <TopNavbar onOpenAuth={openAuthModal} />
      {showJobsSubNav && <JobsSubNav />}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      {/* Live Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-elevated border border-slate-700/70"
          >
            {toast.tone === 'emerald' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white">{toast.title}</p>
              {toast.message && <p className="text-[11px] text-slate-300 mt-0.5">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <AuthModal open={authModalOpen} initialMode={authModalMode} onClose={closeAuthModal} />
    </div>
  );
}
