import { getTodayPeruISO } from '@/utils/formatters';

/**
 * Descarga en CSV los registros técnicos del historial de predicciones.
 */
export function exportTechHistoryCsv(techHistory) {
  if (!Array.isArray(techHistory) || techHistory.length === 0) return;

  const headers = [
    'ID',
    'Fecha_Corte_18h',
    'Fecha_Diana_06h',
    'TT_18_C',
    'HR_18_pct',
    'PP_18_hPa',
    'FF_18_ms',
    'Tmin_Predicha_C',
    'Base_Ridge_C',
    'Residual_RF_C',
    'Nivel_Alerta',
    'Notas',
    'Fecha_Creacion'
  ];

  const rows = techHistory.map((p) => [
    p.id || p.Id || '',
    p.cutoffDate || p.CutoffDate || '',
    p.targetDate || p.TargetDate || '',
    p.airTemp18 ?? p.AirTemp18 ?? '',
    p.relativeHumidity18 ?? p.RelativeHumidity18 ?? '',
    p.pressure18 ?? p.Pressure18 ?? '',
    p.windSpeed18 ?? p.WindSpeed18 ?? '',
    p.predictedTmin ?? p.predictedTminC ?? p.PredictedTmin ?? '',
    p.baseRidge ?? p.baseRidgeC ?? p.BaseRidge ?? '',
    p.residualRf ?? p.residualRfC ?? p.ResidualRf ?? '',
    p.alertLevel || p.AlertLevel || '',
    `"${(p.notes || p.Notes || '').replace(/"/g, '""')}"`,
    p.createdAt || p.CreatedAt || ''
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', `historial_tecnico_mantaro_${getTodayPeruISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
