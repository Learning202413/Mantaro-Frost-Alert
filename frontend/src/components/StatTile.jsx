import React from 'react';

/**
 * Celda compacta par etiqueta/valor usada en grillas técnicas de detalle e historial.
 */
export default function StatTile({
  label,
  value,
  tone = 'bg',
  padding = 'compact',
  className = '',
  valueClassName = 'text-ink'
}) {
  const toneClass = tone === 'surface' ? 'bg-surface' : 'bg-bg';
  const paddingClass = padding === 'normal' ? 'p-3' : 'p-2';

  return (
    <div className={`${paddingClass} rounded-lg ${toneClass} border border-line ${className}`.trim()}>
      <span className="text-ink-muted block">{label}</span>
      <span className={`font-bold ${valueClassName}`.trim()}>{value}</span>
    </div>
  );
}
