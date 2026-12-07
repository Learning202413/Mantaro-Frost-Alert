import React from 'react';

export default function PageContainer({
  title,
  subtitle,
  actions,
  maxWidthClass = 'max-w-6xl mx-auto',
  compact = false,
  children
}) {
  return (
    <div
      className={`flex-1 ${
        compact ? 'p-4 lg:py-5 lg:px-6 space-y-3 lg:space-y-4' : 'p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6'
      } ${maxWidthClass} w-full text-left`}
    >
      {(title || subtitle || actions) && (
        <div
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
            compact ? 'pb-3' : 'pb-4'
          } border-b border-line qw-page-header`}
        >
          <div className="space-y-1 min-w-0">
            {title && (
              <h1 className="text-page font-bold text-ink">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-body text-ink-muted">
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2 self-end lg:self-auto max-w-full qw-page-actions">
              {actions}
            </div>
          )}
        </div>
      )}

      <div className={compact ? 'space-y-3 lg:space-y-4' : 'space-y-4 sm:space-y-6'}>{children}</div>
    </div>
  );
}
