import React, { useState, useRef, useEffect } from 'react';
import StatusBadge from '@/components/StatusBadge';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import { AccordionPanel } from '@/components/Accordion';
import StatTile from '@/components/StatTile';
import { useMotionSettings } from '../utils/motion';
import { Inbox, ChevronDown, Trash2, MapPin, Sun } from 'lucide-react';
import { getRiskFromTemp } from '../constants/riskThresholds';
import {
  formatDateWords,
  formatDateDDMMYYYY,
  formatTemp,
  formatHumidity,
  formatPressure,
  formatWind
} from '../utils/formatters';
import { TEXTOS } from '../i18n/textos.es';

function extractZoneName(prediction) {
  const notes = String(prediction.notes || prediction.Notes || '');
  const lower = notes.toLowerCase();
  if (lower.includes('chupaca') || lower.includes('huayao')) return 'Chupaca';
  if (lower.includes('huancayo') || lower.includes('tambo') || lower.includes('pilcomayo')) return 'Huancayo';
  if (lower.includes('concepci')) return 'Concepción';
  if (lower.includes('jauja')) return 'Jauja';
  return TEXTOS.historial.zonaPorDefecto;
}

export default function PredictionTable({
  predictions = [],
  totalCount = 0,
  onDelete,
  onGoToToday
}) {
  const [expandedIds, setExpandedIds] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [exitingIds, setExitingIds] = useState({});
  const exitTimersRef = useRef({});
  const { reducedMotion } = useMotionSettings();

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      Object.values(timers).forEach((t) => clearTimeout(t));
    };
  }, []);

  if (!predictions || predictions.length === 0) {
    const isTrulyEmpty = totalCount === 0;
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-line bg-surface space-y-3">
        <Inbox className="w-10 h-10 text-ink-muted" aria-hidden="true" />
        <p className="text-card font-bold text-ink">
          {isTrulyEmpty ? TEXTOS.historial.vacioTitulo : TEXTOS.historial.vacioSinCoincidencias}
        </p>
        <p className="text-label text-ink-muted max-w-md">
          {TEXTOS.historial.vacioSubtitulo}
        </p>
        {isTrulyEmpty && onGoToToday && (
          <Button
            type="button"
            variant="primary"
            size="md"
            icon={Sun}
            onClick={onGoToToday}
          >
            {TEXTOS.acciones.irAHoy}
          </Button>
        )}
      </div>
    );
  }

  const toggleExpand = (key) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConfirmDelete = (cardKey, id) => {
    setConfirmDeleteId(null);
    setExitingIds((prev) => ({ ...prev, [cardKey]: true }));
    const delay = reducedMotion ? 100 : 200;
    exitTimersRef.current[cardKey] = setTimeout(() => {
      onDelete(id);
      setExitingIds((prev) => {
        const next = { ...prev };
        delete next[cardKey];
        return next;
      });
    }, delay);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {predictions.map((p, idx) => {
        const id = p.id || p.Id;
        const cardKey = id ?? idx;
        const cutoff = p.cutoffDate || p.CutoffDate || '';
        const target = p.targetDate || p.TargetDate || '';
        const tt18 = p.airTemp18 ?? p.AirTemp18;
        const hr18 = p.relativeHumidity18 ?? p.RelativeHumidity18;
        const pp18 = p.pressure18 ?? p.Pressure18;
        const ff18 = p.windSpeed18 ?? p.WindSpeed18;
        const tmin = p.predictedTmin ?? p.predictedTminC ?? p.PredictedTmin;
        const baseRidge = p.baseRidge ?? p.baseRidgeC ?? p.BaseRidge;
        const residualRf = p.residualRf ?? p.residualRfC ?? p.ResidualRf;
        const alert = p.alertLevel || p.AlertLevel || 'GREEN';
        const tempRisk = getRiskFromTemp(tmin);
        const zoneName = extractZoneName(p);
        const isExpanded = Boolean(expandedIds[cardKey]);
        const isConfirmingDelete = confirmDeleteId === cardKey;
        const isExiting = Boolean(exitingIds[cardKey]);

        return (
          <StaggerBlock key={cardKey} index={idx} maxItems={8} className="h-full">
            <div className={`card-collapse-wrapper h-full ${isExiting ? 'is-exiting' : ''}`}>
              <div className="card-collapse-inner h-full">
                <article
                  className="h-full rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-3 text-left card-interactive hover-lift"
                >
            {/* Cabecera de tarjeta: fecha en palabras + semáforo con icono y palabra */}
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-line">
              <div className="space-y-1">
                <div className="text-card font-bold text-ink">
                  {formatDateWords(target || cutoff)}
                </div>
                <div className="flex items-center gap-1 text-label text-ink-muted">
                  <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                  <span>{zoneName}</span>
                </div>
              </div>
              <StatusBadge level={alert} size="sm" showThreshold={false} />
            </div>

            {/* Mínima esperada en palabras simples */}
            <div className={`text-card font-bold ${tempRisk.textClass}`}>
              {TEXTOS.historial.seEsperaba(formatTemp(tmin, 1))}
            </div>

            {/* Confirmación en línea de eliminación o botones Ver más / Eliminar */}
            {isConfirmingDelete ? (
              <div className="p-3 rounded-xl bg-brand-soft border border-line space-y-2">
                <p className="text-label font-bold text-ink">
                  {TEXTOS.historial.confirmarEliminarPregunta}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleConfirmDelete(cardKey, id)}
                  >
                    {TEXTOS.acciones.confirmarEliminar}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmDeleteId(null)}
                  >
                    {TEXTOS.acciones.cancelar}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={ChevronDown}
                  iconClassName={`chevron-rotate ${isExpanded ? 'is-open' : ''}`}
                  onClick={() => toggleExpand(cardKey)}
                  className="flex-1"
                >
                  {isExpanded ? TEXTOS.acciones.ocultar : TEXTOS.acciones.verMas}
                </Button>

                {onDelete && id !== undefined && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setConfirmDeleteId(cardKey)}
                  >
                    {TEXTOS.acciones.eliminar}
                  </Button>
                )}
              </div>
            )}

            {/* Datos técnicos ocultos dentro de "Ver más" */}
            <AccordionPanel isOpen={isExpanded}>
              <div className="pt-3 border-t border-line space-y-2 text-label">
                <div className="font-bold text-ink">
                  {TEXTOS.historial.datosTecnicosCard}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <StatTile label="ID" value={`#${id ?? '-'}`} />
                  <StatTile
                    label="Corte / Diana"
                    value={`${formatDateDDMMYYYY(cutoff)} → ${formatDateDDMMYYYY(target)}`}
                  />
                  <StatTile
                    label="TT 18h / HR 18h"
                    value={`${formatTemp(tt18, 1)} · ${formatHumidity(hr18, 0)}`}
                  />
                  <StatTile
                    label="PP 18h / FF 18h"
                    value={`${formatPressure(pp18, 1)} · ${formatWind(ff18, 1)}`}
                  />
                  <StatTile
                    label="Base Ridge / Residual RF"
                    value={`${baseRidge !== undefined ? formatTemp(baseRidge, 2) : '--'} / ${residualRf !== undefined ? formatTemp(residualRf, 2) : '--'}`}
                    className="col-span-2"
                  />
                </div>
                {p.notes && (
                  <p className="text-ink-muted">
                    <strong>Notas:</strong> {p.notes}
                  </p>
                )}
              </div>
            </AccordionPanel>
                </article>
              </div>
            </div>
          </StaggerBlock>
        );
      })}
    </div>
  );
}
