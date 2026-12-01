import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  items: Array<{ label: string; active?: boolean; onClick?: () => void }>;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mb-4">
      <div className="flex items-center hover:text-ink cursor-pointer whitespace-nowrap">
        <Home className="w-3.5 h-3.5 mr-1 shrink-0" />
        <span>CPSE Master</span>
      </div>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="w-3 h-3 text-ink-muted shrink-0" />
          {item.active ? (
            <span className="font-semibold text-ink whitespace-nowrap">{item.label}</span>
          ) : (
            <span
              onClick={item.onClick}
              className={`hover:text-ink whitespace-nowrap ${item.onClick ? 'cursor-pointer hover:underline' : ''}`}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
