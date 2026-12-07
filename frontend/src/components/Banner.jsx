import React from 'react';
import { Info, AlertTriangle, X } from 'lucide-react';
import Button from './Button';

export default function Banner({
  variant = 'info',
  icon: CustomIcon,
  message,
  children,
  actionLabel,
  onAction,
  actionIcon,
  onClose,
  closeLabel = 'Cerrar aviso',
  className = '',
  fullWidthBar = false
}) {
  const bodyContent = children || message;
  if (!bodyContent) return null;

  const isBrandSolid = variant === 'brand';
  const Icon = CustomIcon || (variant === 'warning' ? AlertTriangle : Info);

  const containerClasses = fullWidthBar
    ? isBrandSolid
      ? 'w-full bg-brand text-on-brand border-b border-brand-hover px-4 py-2 md:px-6'
      : 'w-full bg-brand-soft text-ink border-b border-line-strong px-4 py-2 md:px-6'
    : 'p-4 rounded-xl border border-line-strong bg-brand-soft text-ink';

  return (
    <div
      role="status"
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-label ${containerClasses} ${className}`}
    >
      <div className="flex items-start gap-2 min-w-0">
        <Icon
          className={`w-5 h-5 shrink-0 mt-1 ${isBrandSolid ? 'text-on-brand' : 'text-brand-ink'}`}
          aria-hidden="true"
        />
        <div className="min-w-0">{bodyContent}</div>
      </div>

      {(actionLabel || onClose) && (
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {actionLabel && onAction && (
            <Button
              type="button"
              variant={isBrandSolid ? 'secondary' : 'primary'}
              size="sm"
              icon={actionIcon}
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
