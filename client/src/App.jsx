import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import JobsDiscoverPage from './pages/JobsDiscoverPage';
import AiRecommendationsPage from './pages/AiRecommendationsPage';
import ApplicationsHubPage from './pages/ApplicationsHubPage';
import SavedJobsPage from './pages/SavedJobsPage';
import ResumeProfilePage from './pages/ResumeProfilePage';
import JobAlertsPage from './pages/JobAlertsPage';
import FeedPage from './pages/FeedPage';
import NetworkPage from './pages/NetworkPage';
import AuthGatePage from './pages/AuthGatePage';

function RequireAuth({ title, description, children }) {
  const { user } = useAuth();
  if (!user) {
    return <AuthGatePage title={title} description={description} />;
  }
  return children;
}

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F2EE] flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card px-8 py-6 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-linkedin-blue text-white font-display font-extrabold text-xl flex items-center justify-center mx-auto">
            in
          </div>
          <p className="text-sm font-bold text-slate-800">Preparing LinkedIn Jobs Hub...</p>
          <p className="text-xs text-slate-500">Connecting MongoDB & AI Matching Engine</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/jobs" replace />} />
        <Route path="/jobs" element={<JobsDiscoverPage />} />
        <Route
          path="/jobs/ai-matches"
          element={
            <RequireAuth
              title="AI Shortlist & Placement Engine"
              description="Create an account or sign in and add your resume or LinkedIn experiences to see ranked Shortlist & Placement probabilities."
            >
              <AiRecommendationsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/jobs/applications"
          element={
            <RequireAuth
              title="Applications Command Hub"
              description="Sign in to track live application statuses, finish incomplete drafts in 1 click, and beat deadlines on starred jobs."
            >
              <ApplicationsHubPage />
            </RequireAuth>
          }
        />
        <Route
          path="/jobs/saved"
          element={
            <RequireAuth
              title="Saved & Starred Jobs"
              description="Sign in to view and manage your starred roles and deadline alerts."
            >
              <SavedJobsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/jobs/resume"
          element={
            <RequireAuth
              title="Resume & LinkedIn Experiences"
              description="Sign in to upload your resume, manage LinkedIn experiences, and power AI matching and 1-Click Apply."
            >
              <ResumeProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="/jobs/alerts"
          element={
            <RequireAuth
              title="Job Alerts & 1-Click Autofill Preferences"
              description="Sign in to configure job alert thresholds and 1-Click autofill preferences."
            >
              <JobAlertsPage />
            </RequireAuth>
          }
        />
        <Route path="/feed" element={<FeedPage />} />
        <Route
          path="/network"
          element={
            <RequireAuth
              title="Network & Referral Signals"
              description="Sign in to see your LinkedIn connections and company referral boosts."
            >
              <NetworkPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/jobs" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
