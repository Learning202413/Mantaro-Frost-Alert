import React from 'react';
import { RefreshCw, Download } from 'lucide-react';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import { TEXTOS } from '@/i18n/textos.es';
import {
  formatDecimal,
  formatTemp,
  formatHumidity,
  formatDateDDMMYYYY
} from '@/utils/formatters';

export default function TechnicalHistorySection({
  techHistory,
  techHistoryLoading,
  techHistoryError,
  onExportCsv,
  onRefresh
}) {
  return (
    <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div>
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.modoTecnico.historialTecnicoTitulo}
          </h2>
          <p className="text-label text-ink-muted">
            {TEXTOS.modoTecnico.historialTecnicoSubtitulo}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={Download}
            disabled={techHistory.length === 0}
            onClick={onExportCsv}
          >
            {TEXTOS.acciones.exportarCsv}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            loading={techHistoryLoading}
            onClick={onRefresh}
          >
            {TEXTOS.acciones.actualizar}
          </Button>
        </div>
      </div>

      {techHistoryLoading ? (
        <div className="p-4 text-label text-ink-muted">Cargando registros técnicos...</div>
      ) : techHistoryError ? (
        <div className="p-4 rounded-xl bg-bg border border-line flex flex-wrap items-center justify-between gap-2">
          <span className="text-label text-ink">{techHistoryError}</span>
          <Button type="button" variant="secondary" size="sm" icon={RefreshCw} onClick={onRefresh}>
            {TEXTOS.acciones.reintentar}
          </Button>
        </div>
      ) : techHistory.length === 0 ? (
        <div className="p-4 text-label text-ink-muted">No hay predicciones registradas en el historial.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-bg text-label font-bold text-ink">
                <th className="py-3 px-3">ID</th>
                <th className="py-3 px-3">Corte vespertino</th>
                <th className="py-3 px-3">Fecha diana</th>
                <th className="py-3 px-3">TT 18h</th>
                <th className="py-3 px-3">HR 18h</th>
                <th className="py-3 px-3">Tmin predicha</th>
                <th className="py-3 px-3">Base / RF</th>
                <th className="py-3 px-3">Alerta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-label">
              {techHistory.map((item, idx) => {
                const tmin = item.predictedTmin ?? item.predictedTminC ?? item.PredictedTmin;
                const base = item.baseRidge ?? item.baseRidgeC ?? item.BaseRidge;
                const rf = item.residualRf ?? item.residualRfC ?? item.ResidualRf;
                return (
                  <tr key={item.id || item.Id || idx} className="hover:bg-brand-soft">
                    <td className="py-3 px-3 font-bold text-ink-muted">#{item.id || item.Id || '-'}</td>
                    <td className="py-3 px-3 text-ink">{formatDateDDMMYYYY(item.cutoffDate || item.CutoffDate)}</td>
                    <td className="py-3 px-3 text-ink">{formatDateDDMMYYYY(item.targetDate || item.TargetDate)}</td>
                    <td className="py-3 px-3 text-ink">{formatTemp(item.airTemp18 ?? item.AirTemp18, 1)}</td>
                    <td className="py-3 px-3 text-ink">{formatHumidity(item.relativeHumidity18 ?? item.RelativeHumidity18, 0)}</td>
                    <td className="py-3 px-3 font-bold text-ink">{formatTemp(tmin, 2)}</td>
                    <td className="py-3 px-3 text-ink-muted">
                      {base !== undefined ? formatDecimal(base, 2) : '--'} / {rf !== undefined ? formatDecimal(rf, 2) : '--'}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge level={item.alertLevel || item.AlertLevel} size="sm" showThreshold={false} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
