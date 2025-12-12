import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStatusConfig = (status: string) => {
    const normalized = status.toUpperCase();
    
    if (normalized.includes('APPROVED')) {
      return {
        label: normalized.includes('MANUAL') ? 'Approved (Manual)' : 'Approved',
        className: 'bg-green-500/20 text-green-300 border-green-500/50',
      };
    }
    if (normalized.includes('REJECTED')) {
      return {
        label: normalized.includes('MANUAL') ? 'Rejected (Manual)' : 'Rejected',
        className: 'bg-red-500/20 text-red-300 border-red-500/50',
      };
    }
    if (normalized.includes('MANUAL_REVIEW') || normalized.includes('PENDING')) {
      return {
        label: 'Pending Review',
        className: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
      };
    }
    return {
      label: status,
      className: 'bg-white/10 text-white/70 border-white/30',
    };
  };

  const config = getStatusConfig(status);
  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${config.className} ${sizes[size]}`}
    >
      {config.label}
    </span>
  );
};

