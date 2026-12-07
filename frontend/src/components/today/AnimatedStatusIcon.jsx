import React from 'react';

export default function AnimatedStatusIcon({ riskCode, FallbackIcon }) {
  if (riskCode === 'SAFE') {
    return (
      <svg
        className="w-8 h-8 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" className="check-circle-draw" />
        <path d="m9 12 2 2 4-4" className="check-tick-draw" />
      </svg>
    );
  }
  if (!FallbackIcon) return null;
  const animClass =
    riskCode === 'SEVERE'
      ? 'snowflake-enter'
      : riskCode === 'PREVENTIVE'
        ? 'warn-shake-once'
        : '';
  return <FallbackIcon className={`w-8 h-8 shrink-0 ${animClass}`} aria-hidden="true" />;
}
