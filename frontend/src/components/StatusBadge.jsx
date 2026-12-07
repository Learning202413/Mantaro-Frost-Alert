import React from 'react';
import { getRiskFromLevel } from '../constants/riskThresholds';

export default function StatusBadge({ level, size = 'md', showIcon = true, showThreshold = true }) {
  const risk = getRiskFromLevel(level);
  const IconComponent = risk.icon;
  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1 text-label'
      : size === 'lg'
      ? 'px-4 py-2 text-body'
      : 'px-3 py-1 text-label';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border font-bold ${risk.badgeClass} ${sizeClasses}`}
    >
      {showIcon && <IconComponent className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <span>{showThreshold ? risk.badgeLabel : risk.label}</span>
    </span>
  );
}
