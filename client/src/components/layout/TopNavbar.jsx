import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CheckCheck,
  Home,
  Search,
  Sparkles,
  Users,
  ChevronDown,
  FileText,
  UserCog,
  LogOut,
  LogIn,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

export default function TopNavbar({ onOpenAuth }) {
  const { user, counts, refreshMe, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const isJobsSection = location.pathname.startsWith('/jobs') || location.pathname === '/';
  const actionNeededCount = (counts.incompleteCount || 0) + (counts.starredEndingCount || 0);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
    } catch {
      // Ignore quietly
    }
  };

  useEffect(() => {
    if (showAlerts && user) loadNotifications();
  }, [showAlerts, user]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await refreshMe();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <Link to="/jobs" className="flex items-center gap-2 shrink-0 group">
            <div className="w-9 h-9 rounded-lg bg-linkedin-blue flex items-center justify-center text-white font-display font-extrabold text-lg shadow-sm group-hover:bg-linkedin-blueDark transition">
              in
            </div>
            <div className="hidden md:block leading-tight">
              <span className="font-display font-bold text-slate-900 text-sm block">LinkedIn</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-linkedin-blue block">
                Jobs Reimagined
              </span>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs, MERN skills, or companies..."
              className="w-full rounded-full bg-slate-100 border border-transparent pl-9 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:bg-white focus:border-linkedin-blue focus:outline-none focus:ring-2 focus:ring-linkedin-blue/15 transition"
            />
          </form>
        </div>

        {/* Main Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink
            to="/feed"
            className={({ isActive }) =>
              `flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition ${
                isActive
                  ? 'text-slate-900 bg-slate-100 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`
            }
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Feed</span>
          </NavLink>

          <NavLink
            to="/network"
            className={({ isActive }) =>
              `flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition ${
                isActive
                  ? 'text-slate-900 bg-slate-100 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`
            }
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Network</span>
          </NavLink>

          <Link
            to="/jobs"
            className={`relative flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              isJobsSection
                ? 'bg-linkedin-blueSoft text-linkedin-blue ring-1 ring-linkedin-blue/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Jobs Hub</span>
            {actionNeededCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold tabular-nums">
                {actionNeededCount}
              </span>
            )}
          </Link>

          {/* Notifications Popover */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowAlerts((v) => !v);
                  setShowProfileMenu(false);
                }}
                className="relative p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {counts.unreadNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>

              {showAlerts && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-elevated border border-slate-200 overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Live Job Alerts
                    </span>
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-linkedin-blue hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-500">You are all caught up.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => {
                            setShowAlerts(false);
                            navigate(n.link || '/jobs/applications');
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${
                            !n.read ? 'bg-linkedin-blueSoft/40' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-linkedin-blue shrink-0 mt-1" />}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile Switcher or Sign In / Create Account */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu((v) => !v);
                  setShowAlerts(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-slate-100 transition border border-slate-200/80"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-linkedin-blue to-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {user.avatarInitials || 'LI'}
                  </div>
                )}
                <span className="hidden lg:inline text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-elevated border border-slate-200 overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{user.headline}</p>
                    {user.openToWork && (
                      <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                        <Sparkles className="w-3 h-3" /> Open to Work
                      </span>
                    )}
                  </div>
                  <div className="p-1.5">
                    <Link
                      to="/jobs/resume"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <FileText className="w-4 h-4 text-linkedin-blue" />
                      Resume & LinkedIn Experiences
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onOpenAuth('login');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 text-left"
                    >
                      <UserCog className="w-4 h-4 text-slate-500" />
                      Switch Account
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 rounded-full bg-linkedin-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-linkedin-blueDark transition"
              >
                <UserPlus className="w-3.5 h-3.5" /> Join Now
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
