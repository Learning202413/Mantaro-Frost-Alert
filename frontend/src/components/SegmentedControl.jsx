import React from 'react';

/**
 * Grupo de opciones excluyentes accesible (role="radiogroup" / role="radio").
 */
export default function SegmentedControl({
  ariaLabel,
  options,
  value,
  onChange,
  columnsClass = 'grid-cols-3',
  gapClass = 'gap-2',
  buttonClassName = 'min-h-11 px-3 py-2 inline-flex items-center justify-center gap-2'
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`grid ${columnsClass} ${gapClass} p-1 rounded-xl bg-bg border border-line-strong`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const IconComp = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`${buttonClassName} rounded-lg text-label font-bold interactive-press cursor-pointer ${
              active
                ? 'bg-brand text-on-brand'
                : 'text-ink hover:bg-brand-soft'
            }`}
          >
            {IconComp && <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
