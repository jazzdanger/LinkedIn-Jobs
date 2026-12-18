export function formatHoursRemaining(hoursRemaining) {
  if (hoursRemaining === undefined || hoursRemaining === null) return '';
  if (hoursRemaining <= 0) return 'Closing soon';
  if (hoursRemaining < 24) return `${hoursRemaining}h left`;
  const days = Math.floor(hoursRemaining / 24);
  const hrs = hoursRemaining % 24;
  return hrs > 0 ? `${days}d ${hrs}h left` : `${days}d left`;
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return 'Recently';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function scoreBadgeTheme(score = 0) {
  if (score >= 85) {
    return {
      pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700'
    };
  }
  if (score >= 70) {
    return {
      pill: 'bg-sky-50 text-linkedin-blue border-sky-200',
      bar: 'bg-linkedin-blue',
      text: 'text-linkedin-blue'
    };
  }
  if (score >= 55) {
    return {
      pill: 'bg-amber-50 text-amber-700 border-amber-200',
      bar: 'bg-amber-500',
      text: 'text-amber-700'
    };
  }
  return {
    pill: 'bg-slate-100 text-slate-600 border-slate-200',
    bar: 'bg-slate-400',
    text: 'text-slate-600'
  };
}

export const PIPELINE_STAGES = [
  { key: 'applied', label: 'Applied' },
  { key: 'screening', label: 'ATS Screened' },
  { key: 'recruiter_review', label: 'Recruiter View' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' }
];
