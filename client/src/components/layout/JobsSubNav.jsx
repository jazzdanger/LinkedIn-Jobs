import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BellRing,
  Bookmark,
  Compass,
  FileUser,
  Layers,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function JobsSubNav() {
  const { counts, user } = useAuth();
  const pendingAction = (counts.incompleteCount || 0) + (counts.starredEndingCount || 0);

  const items = [
    {
      to: '/jobs',
      end: true,
      icon: Compass,
      label: 'Discover Jobs',
      sublabel: 'Clean Search'
    },
    {
      to: '/jobs/ai-matches',
      icon: Sparkles,
      label: 'AI Recommended',
      sublabel: 'Shortlist & Placement',
      badge: 'AI',
      badgeStyle: 'bg-emerald-100 text-emerald-800'
    },
    {
      to: '/jobs/applications',
      icon: Layers,
      label: 'Applications Hub',
      sublabel: 'Live Status & 1-Click',
      badge: counts.activeCount + pendingAction > 0 ? `${counts.activeCount} live${pendingAction > 0 ? ` · ${pendingAction} todo` : ''}` : null,
      badgeStyle: pendingAction > 0 ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-linkedin-blue'
    },
    {
      to: '/jobs/saved',
      icon: Bookmark,
      label: 'Saved & Starred',
      sublabel: 'Bookmarks',
      badge: counts.starredCount > 0 ? String(counts.starredCount) : null,
      badgeStyle: 'bg-slate-100 text-slate-700'
    },
    {
      to: '/jobs/resume',
      icon: FileUser,
      label: 'Resume & Experience',
      sublabel: 'AI Context',
      badge: user?.skills?.length ? `${user.skills.length} skills` : null,
      badgeStyle: 'bg-indigo-50 text-indigo-700'
    },
    {
      to: '/jobs/alerts',
      icon: BellRing,
      label: 'Job Alerts & Prefs',
      sublabel: '1-Click Autofill'
    }
  ];

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll py-2.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition shrink-0 ${
                    isActive
                      ? 'bg-linkedin-blue text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'}`} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          isActive ? 'bg-white/20 text-white' : item.badgeStyle
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
