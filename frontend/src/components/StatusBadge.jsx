import React from 'react';
import { getRiskFromLevel } from '@/constants/riskThresholds';

export default function StatusBadge({
  level,
  risk,
  size = 'md',
  showIcon = true,
  showThreshold = true,
  label,
  gapClass = 'gap-2',
  paddingClass,
  className = ''
}) {
  const resolvedRisk = risk || getRiskFromLevel(level);
  const IconComponent = resolvedRisk.icon;
  const resolvedPadding =
    paddingClass ||
    (size === 'sm'
      ? 'px-3 py-1 text-label'
      : size === 'lg'
      ? 'px-4 py-2 text-body'
      : 'px-3 py-1 text-label');

  return (
    <span
      className={`inline-flex items-center ${gapClass} rounded-full border font-bold ${resolvedRisk.badgeClass} ${resolvedPadding} ${className}`.trim()}
    >
      {showIcon && <IconComponent className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <span>{label ?? (showThreshold ? resolvedRisk.badgeLabel : resolvedRisk.label)}</span>
    </span>
  );
}
