import React from 'react';
import { isTodo } from '../data/helpers';

interface DetailsSoonBadgeProps {
  value?: string | null;
  label?: string;
  className?: string;
}

export const DetailsSoonBadge: React.FC<DetailsSoonBadgeProps> = ({
  value,
  label,
  className = '',
}) => {
  if (!isTodo(value)) {
    return <span className={className}>{value}</span>;
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono-hud uppercase tracking-wider whitespace-nowrap border border-[#FCEE0A]/40 bg-[#FCEE0A]/10 text-[#FCEE0A] ${className}`}
      title="Confirmed details will be announced soon"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#FCEE0A]" aria-hidden="true" />
      {label ? `${label}: Details soon` : 'Details soon'}
    </span>
  );
};
