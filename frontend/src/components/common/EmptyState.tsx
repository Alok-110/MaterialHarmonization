import React from 'react';
import { FolderSearch } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'No records match your current filter selection.',
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div className="py-12 px-4 flex flex-col items-center justify-center text-center bg-surface-muted rounded-2xl border border-dashed border-hairline-strong">
      <div className="w-12 h-12 rounded-full bg-surface border border-hairline flex items-center justify-center text-ink-secondary mb-3">
        {icon || <FolderSearch className="w-6 h-6" />}
      </div>
      <h3 className="text-base font-semibold text-ink font-display">{title}</h3>
      <p className="text-sm text-ink-secondary max-w-sm mt-1">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-5 py-2 bg-ink hover:bg-accent text-ink-inverse rounded-full text-sm font-semibold transition-colors whitespace-nowrap"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
