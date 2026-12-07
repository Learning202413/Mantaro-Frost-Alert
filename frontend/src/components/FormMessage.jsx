import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function FormMessage({
  type = 'info',
  message,
  onClose,
  className = ''
}) {
  if (!message) return null;

  const configs = {
    success: {
      bgClass: 'bg-brand-soft border-brand-ink text-ink',
      icon: CheckCircle2
    },
    error: {
      bgClass: 'bg-brand-soft border-brand-ink text-ink',
      icon: AlertCircle
    },
    info: {
      bgClass: 'bg-brand-soft border-line-strong text-ink',
      icon: Info
    }
  };

  const config = configs[type] || configs.info;
  const IconComponent = config.icon;

  return (
    <div
      className={`flex items-start justify-between gap-3 p-3 rounded-xl border text-label ${config.bgClass} ${className}`}
    >
      <div className="flex items-start gap-2">
        <IconComponent className="w-5 h-5 shrink-0 mt-1 text-brand-ink" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          type="button"
          aria-label="Cerrar mensaje"
          className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
