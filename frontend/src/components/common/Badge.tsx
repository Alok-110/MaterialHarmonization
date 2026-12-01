import React from 'react';

interface ConfidenceBadgeProps {
  level: 'high' | 'medium' | 'low' | 'rejected' | string;
  score?: number;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ level, score }) => {
  const normalizedLevel = level.toLowerCase();

  let colorClasses = 'bg-surface-muted text-ink-secondary border-hairline';
  let label = level;

  if (normalizedLevel === 'high') {
    colorClasses = 'bg-success-soft text-success border-success-border';
    label = 'High Match';
  } else if (normalizedLevel === 'medium') {
    colorClasses = 'bg-warning-soft text-warning border-warning-border';
    label = 'Medium Match';
  } else if (normalizedLevel === 'low') {
    colorClasses = 'bg-accent-soft text-accent border-accent-border';
    label = 'Low Match';
  } else if (normalizedLevel === 'rejected') {
    colorClasses = 'bg-danger-soft text-danger border-danger-border';
    label = 'Incompatible';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${colorClasses}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0"></span>
      <span>{label}</span>
      {score !== undefined && (
        <span className="font-mono text-[11px] opacity-85">({(score * 100).toFixed(1)}%)</span>
      )}
    </span>
  );
};

interface StatusBadgeProps {
  status:
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'needs_correction'
    | 'correction_requested'
    | 'completed'
    | 'processing'
    | 'failed'
    | 'partial'
    | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const norm = status.toLowerCase();

  let color = 'bg-surface-muted text-ink-secondary border-hairline';
  let display = status;

  if (norm === 'approved' || norm === 'completed') {
    color = 'bg-success-soft text-success border-success-border';
    display = norm === 'approved' ? 'Approved' : 'Completed';
  } else if (norm === 'pending') {
    color = 'bg-accent-soft text-accent border-accent-border';
    display = 'Pending Review';
  } else if (norm === 'rejected' || norm === 'failed') {
    color = 'bg-danger-soft text-danger border-danger-border';
    display = norm === 'rejected' ? 'Rejected' : 'Failed';
  } else if (norm === 'needs_correction' || norm === 'correction_requested' || norm === 'partial') {
    color = 'bg-warning-soft text-warning border-warning-border';
    display = norm === 'partial' ? 'Partially Done' : 'Needs Correction';
  } else if (norm === 'processing' || norm === 'running') {
    color = 'bg-ink text-ink-inverse border-ink';
    display = 'Processing';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${color}`}
    >
      {display}
    </span>
  );
};

export const RoleBadge: React.FC<{ role: string }> = ({ role }) => {
  const r = role.toLowerCase();
  let color = 'bg-surface-muted text-ink-secondary border-hairline';
  let label = role;

  if (r === 'admin') {
    color = 'bg-ink text-ink-inverse border-ink';
    label = 'Admin';
  } else if (r === 'cpse_manager') {
    color = 'bg-accent-soft text-accent border-accent-border';
    label = 'CPSE Manager';
  } else if (r === 'reviewer') {
    color = 'bg-success-soft text-success border-success-border';
    label = 'Reviewer';
  } else {
    color = 'bg-surface-muted text-ink-secondary border-hairline';
    label = 'Viewer';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${color}`}
    >
      {label}
    </span>
  );
};
