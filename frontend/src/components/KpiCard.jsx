import React from 'react';

export default function KpiCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  trend,
  color = 'brand',
  className = ''
}) {
  const colorMap = {
    brand: 'border-line bg-brand-soft text-brand-ink',
    neutral: 'border-line bg-bg text-ink',
    'risk-ok': 'border-risk-ok-solid bg-risk-ok-bg text-risk-ok-text',
    'risk-warn': 'border-risk-warn-solid bg-risk-warn-bg text-risk-warn-text',
    'risk-danger': 'border-risk-danger-solid bg-risk-danger-bg text-risk-danger-text'
  };

  const valueColorMap = {
    'risk-ok': 'text-risk-ok-text',
    'risk-warn': 'text-risk-warn-text',
    'risk-danger': 'text-risk-danger-text'
  };

  const currentTheme = colorMap[color] || colorMap.brand;
  const valueTextColor = valueColorMap[color] || 'text-ink';

  return (
    <div
      className={`rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-2 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-label font-normal text-ink-muted">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-lg border ${currentTheme} shrink-0`}>
            <Icon className="w-4 h-4 text-current" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`text-card font-bold ${valueTextColor}`}>
          {value}
        </span>
        {unit && (
          <span className="text-label font-normal text-ink-muted shrink-0">
            {unit}
          </span>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="flex flex-wrap items-center gap-2 text-label text-ink-muted">
          {trend && <span className="font-bold text-ink shrink-0">{trend}</span>}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
