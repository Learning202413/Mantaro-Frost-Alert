import React, { useState } from 'react';
import { HelpCircle, AlertTriangle } from 'lucide-react';

export default function InputField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  required = false,
  step,
  min,
  max,
  unit,
  helperText,
  farmerExplanation,
  error,
  disabled = false,
  className = ''
}) {
  const [showExplanation, setShowExplanation] = useState(false);

  const numValue =
    type === 'number' && value !== '' && value !== null && value !== undefined
      ? parseFloat(value)
      : null;

  const isOutOfRange =
    numValue !== null &&
    !isNaN(numValue) &&
    ((min !== undefined && numValue < min) || (max !== undefined && numValue > max));

  return (
    <div className={`flex flex-col gap-2 text-left ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2 text-label">
          <label
            htmlFor={id || name}
            className="font-bold text-ink flex items-center gap-1 cursor-pointer"
          >
            <span>{label}</span>
            {required && (
              <span className="text-brand-ink font-bold" title="Campo obligatorio">
                *
              </span>
            )}
          </label>

          <div className="flex items-center gap-2 shrink-0">
            {farmerExplanation && (
              <button
                type="button"
                aria-expanded={showExplanation}
                onClick={() => setShowExplanation((prev) => !prev)}
                className="min-h-11 min-w-11 flex items-center justify-center text-brand-ink hover:bg-brand-soft rounded-lg transition-colors cursor-pointer"
                title="Ver explicación sencilla"
                aria-label="Ver explicación sencilla"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {unit && (
              <span className="px-2 py-1 rounded-lg bg-bg border border-line text-ink text-label font-normal">
                {unit}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="relative rounded-lg">
        <input
          id={id || name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          step={step}
          min={min}
          max={max}
          disabled={disabled}
          className={`w-full min-h-11 rounded-lg bg-surface border px-3 py-2 text-body text-ink placeholder:text-ink-muted transition-colors duration-150 ${
            error || isOutOfRange
              ? 'border-brand-ink bg-brand-soft'
              : 'border-line-strong hover:border-brand-ink focus:border-brand-ink'
          } ${unit ? 'pr-24' : ''}`}
        />

        {unit && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span className="text-label font-normal text-brand-ink bg-brand-soft px-2 py-1 rounded-lg border border-line">
              {unit}
            </span>
          </div>
        )}
      </div>

      {showExplanation && farmerExplanation && (
        <div className="p-3 rounded-lg bg-brand-soft border border-brand-ink text-ink text-label">
          <span className="font-bold text-brand-ink block mb-1">Qué significa para el cultivo:</span>
          {farmerExplanation}
        </div>
      )}

      {isOutOfRange && !error && (
        <div className="flex items-start gap-2 text-label text-ink bg-brand-soft border border-brand-ink rounded-lg p-3">
          <AlertTriangle className="w-4 h-4 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
          <span>
            Valor fuera de lo habitual ({min} a {max} {unit || ''}). Revisa el número ingresado.
          </span>
        </div>
      )}

      {helperText && !error && !isOutOfRange && (
        <p className="text-label text-ink-muted">{helperText}</p>
      )}

      {error && (
        <div className="flex items-start gap-2 text-label text-ink bg-brand-soft border border-brand-ink rounded-lg p-3">
          <AlertTriangle className="w-4 h-4 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
