import React from 'react';
import { BarChart3, Clock, Filter, Play } from 'lucide-react';
import KpiCard from '@/components/KpiCard';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import StatTile from '@/components/StatTile';
import { RISK_DEFINITIONS } from '@/constants/riskThresholds';
import { HORA_6_PM } from '@/utils/formato';
import {
  formatDecimal,
  formatTemp,
  formatHumidity,
  formatWind,
  formatPressure,
  formatDateDDMMYYYY
} from '@/utils/formatters';

const FILTER_OPTIONS = [
  { id: 'ALL', label: 'Todos' },
  { id: 'FROST', label: 'Heladas severas' },
  { id: 'YELLOW', label: 'Alertas tempranas' },
  { id: 'WARM', label: 'Días cálidos' }
];

function getRowMeta(row) {
  const isFrost = row.scenario.includes('Severa');
  const isYellow = row.scenario.includes('Amarilla');
  const risk = isFrost
    ? RISK_DEFINITIONS.SEVERE
    : isYellow
    ? RISK_DEFINITIONS.PREVENTIVE
    : RISK_DEFINITIONS.SAFE;
  const dateStr = formatDateDDMMYYYY(
    `${row.year}-${String(row.month).padStart(2, '0')}-${String(row.day).padStart(2, '0')}`
  );
  return { risk, dateStr };
}

export default function IgpHistoricalSection({
  filteredRows,
  selectedFilter,
  onFilterChange,
  onLoadRow
}) {
  const rowsWithMeta = filteredRows.map((row) => ({
    row,
    ...getRowMeta(row)
  }));

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KpiCard
          title="Años registrados (EMA - IGP)"
          value="2018 - 2025"
          subtitle="Más de 60,000 registros horarios"
          icon={BarChart3}
          color="brand"
        />
        <KpiCard
          title="Hora de corte de lectura"
          value={HORA_6_PM}
          subtitle="Observatorio de Huancayo (3,314 msnm)"
          icon={Clock}
          color="neutral"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-surface border border-line p-4 rounded-xl">
        <div>
          <h2 className="text-card font-bold text-ink">
            Registros meteorológicos históricos EMA - IGP Huancayo
          </h2>
          <p className="text-label text-ink-muted mt-1">
            Carga cualquier registro en el formulario manual para simular la predicción del modelo.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-label text-ink-muted flex items-center gap-1">
            <Filter className="w-4 h-4 text-brand-ink" aria-hidden="true" /> Tipo:
          </span>
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={`min-h-11 px-3 py-2 rounded-lg text-label transition-colors cursor-pointer ${
                selectedFilter === f.id
                  ? 'bg-brand text-on-brand font-bold border border-brand'
                  : 'bg-bg border border-line-strong text-ink hover:bg-brand-soft font-normal'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {rowsWithMeta.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center text-label text-ink-muted">
          No hay registros para el filtro seleccionado.
        </div>
      ) : (
        <>
          {/* Móvil y tablet (< 1024 px): tarjetas */}
          <div className="lg:hidden space-y-3">
            {rowsWithMeta.map(({ row: r, risk, dateStr }) => (
              <article key={r.id} className="rounded-xl border border-line bg-surface p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
                  <div>
                    <div className="text-body font-bold text-ink">{dateStr}</div>
                    <div className="text-label text-ink-muted">{HORA_6_PM}</div>
                  </div>
                  <StatusBadge
                    risk={risk}
                    showThreshold={false}
                    gapClass="gap-1"
                    paddingClass="px-3 py-1 text-label"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-label">
                  <StatTile label="TT 18h" value={formatTemp(r.tt, 2)} />
                  <StatTile label="HR 18h" value={formatHumidity(r.hr, 1)} />
                  <StatTile label="PP 18h" value={formatPressure(r.pp, 1)} />
                  <StatTile label="FF / DD 18h" value={`${formatWind(r.ff, 2)} · ${formatDecimal(r.dd, 1)}°`} />
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={Play}
                  onClick={() => onLoadRow(r)}
                  className="w-full"
                >
                  Cargar en formulario manual
                </Button>
              </article>
            ))}
          </div>

          {/* Escritorio (>= 1024 px): tabla */}
          <div className="hidden lg:block overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg text-label font-bold text-ink">
                  <th className="py-3 px-3">Fecha</th>
                  <th className="py-3 px-3">Hora</th>
                  <th className="py-3 px-3">TT (18h)</th>
                  <th className="py-3 px-3">HR (18h)</th>
                  <th className="py-3 px-3">PP (18h)</th>
                  <th className="py-3 px-3">FF (18h)</th>
                  <th className="py-3 px-3">DD (18h)</th>
                  <th className="py-3 px-3">Escenario</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-label">
                {rowsWithMeta.map(({ row: r, risk, dateStr }) => (
                  <tr key={r.id} className="hover:bg-brand-soft transition-colors text-ink">
                    <td className="py-3 px-3 font-bold text-ink">{dateStr}</td>
                    <td className="py-3 px-3 text-ink-muted">{HORA_6_PM}</td>
                    <td className="py-3 px-3 font-bold text-ink">{formatTemp(r.tt, 2)}</td>
                    <td className="py-3 px-3 text-ink">{formatHumidity(r.hr, 1)}</td>
                    <td className="py-3 px-3 text-ink-muted">{formatPressure(r.pp, 1)}</td>
                    <td className="py-3 px-3 text-ink-muted">{formatWind(r.ff, 2)}</td>
                    <td className="py-3 px-3 text-ink-muted">{formatDecimal(r.dd, 1)}°</td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        risk={risk}
                        showThreshold={false}
                        gapClass="gap-1"
                        paddingClass="px-2 py-1 text-label"
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        icon={Play}
                        onClick={() => onLoadRow(r)}
                      >
                        Cargar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
