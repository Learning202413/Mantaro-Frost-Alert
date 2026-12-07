import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon,
  iconClassName = '',
  className = '',
  href,
  download
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-bold rounded-lg min-h-11 min-w-11 interactive-press hover-lift disabled:bg-bg disabled:text-ink-muted disabled:border-line-strong disabled:cursor-not-allowed cursor-pointer text-center';

  const variants = {
    primary: 'bg-brand hover:bg-brand-hover text-on-brand border border-brand',
    secondary: 'bg-surface hover:bg-brand-soft text-ink border border-line-strong',
    danger: 'bg-ink hover:bg-ink-muted text-surface border border-ink'
  };

  const sizes = {
    sm: 'px-3 py-2 text-label gap-2',
    md: 'px-4 py-2 text-body gap-2',
    lg: 'px-6 py-3 text-body gap-2'
  };

  const LoadingIcon = Icon || Loader2;
  const combinedClasses = `${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  const iconMarkup = loading ? (
    <LoadingIcon className="w-4 h-4 icon-spin text-current shrink-0" aria-hidden="true" />
  ) : Icon ? (
    <Icon className={`w-4 h-4 shrink-0 ${iconClassName}`} aria-hidden="true" />
  ) : null;

  if (href && !disabled && !loading) {
    return (
      <a
        href={href}
        download={download}
        onClick={onClick}
        className={combinedClasses}
      >
        {iconMarkup}
        <span>{children}</span>
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={combinedClasses}
    >
      {iconMarkup}
      <span>{children}</span>
    </button>
  );
}
