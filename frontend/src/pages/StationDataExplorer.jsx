import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import KpiCard from '../components/KpiCard';
import Button from '../components/Button';
import InputField from '../components/InputField';
import FormMessage from '../components/FormMessage';
import StatusBadge from '../components/StatusBadge';
import StaggerBlock from '../components/StaggerBlock';
import MotionPreferenceToggle from '../components/MotionPreferenceToggle';
import { useStation } from '../context/StationContext';
import { frostPredictionService } from '../services/frostPredictionService';
import { EXCLUDED_ZONES } from '../services/weatherService';
import { IGP_STATION_EXPLORER_ROWS, PRESET_SCENARIOS } from '../utils/sampleData';
import { getRiskFromTemp, RISK_DEFINITIONS } from '../constants/riskThresholds';
import { TEXTOS } from '../i18n/textos.es';
import {
  formatDecimal,
  formatTemp,
  formatHumidity,
  formatWind,
  formatPressure,
  formatDateDDMMYYYY,
  getTodayPeruISO
} from '../utils/formatters';
import {
  HORA_6_PM,
  HORA_12_AM,
  HORA_7_AM,
  HORA_12_PM,
  formatearRangoHoras
} from '../utils/formato';
import {
  BarChart3,
  Database,
  MapPin,
  Play,
  Filter,
  Clock,
  Radio,
  Cpu,
  RefreshCw,
  Sparkles,
  ChevronDown,
  AlertTriangle,
  Droplets,
  Sunrise,
  Sun,
  RotateCcw,
  Award,
  Download
} from 'lucide-react';

function createInitialManualForm() {
  return {
    airTemp18: '9.27',
    relativeHumidity18: '49.0',
    pressure18: '688.6',
    windSpeed18: '3.0',
    windDirection18: '303.4',
    minTempToday: '1.2',
    rrAfternoon: '0.0',
    date: getTodayPeruISO(),
    notes: 'Ingreso manual desde Modo técnico (IGP Huancayo).'
  };
}

export default function StationDataExplorer() {
  const navigate = useNavigate();
  const { activateDemo } = useStation();
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  // Estado técnico del sistema
  const [systemLoading, setSystemLoading] = useState(true);
  const [systemError, setSystemError] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [latency, setLatency] = useState({ vps: null, openMeteo: null });

  // Formulario manual en 3 etapas
  const [formData, setFormData] = useState(createInitialManualForm);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictMessage, setPredictMessage] = useState(null);
  const [predictResult, setPredictResult] = useState(null);
  const [showExcludedZones, setShowExcludedZones] = useState(false);

  // Historial técnico y exportación CSV
  const [techHistory, setTechHistory] = useState([]);
  const [techHistoryLoading, setTechHistoryLoading] = useState(true);
  const [techHistoryError, setTechHistoryError] = useState(null);

  const loadTechHistory = useCallback(async () => {
    setTechHistoryLoading(true);
    setTechHistoryError(null);
    try {
      const records = await frostPredictionService.getPredictionHistory();
      const realRecords = Array.isArray(records)
        ? records.filter((item) => !item?.isDemo && !String(item?.notes || item?.Notes || '').toLowerCase().includes('demostración'))
        : [];
      setTechHistory(realRecords);
    } catch {
      setTechHistory([]);
      setTechHistoryError(TEXTOS.historial.errorCargar);
    } finally {
      setTechHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTechHistory();
  }, [loadTechHistory]);

  const handleExportCsv = () => {
    if (!techHistory.length) return;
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
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `historial_tecnico_mantaro_${getTodayPeruISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const checkSystemStatus = useCallback(async () => {
    setSystemLoading(true);
    setSystemError(null);

    const startVps = performance.now();
    try {
      const [health, info] = await Promise.all([
        frostPredictionService.getHealth(),
        frostPredictionService.getModelInfo().catch(() => null)
      ]);
      const vpsMs = Math.round(performance.now() - startVps);
      setHealthInfo(health);
      setModelInfo(info);
      setLatency((prev) => ({ ...prev, vps: vpsMs }));
    } catch {
      setSystemError('No pudimos verificar el estado del backend y del servicio ML.');
    }

    const startMeteo = performance.now();
    try {
      const testRes = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=-12.04&longitude=-75.32&current_weather=true',
        { signal: AbortSignal.timeout(3500) }
      );
      if (testRes.ok) {
        setLatency((prev) => ({ ...prev, openMeteo: Math.round(performance.now() - startMeteo) }));
      }
    } catch {
      setLatency((prev) => ({ ...prev, openMeteo: null }));
    } finally {
      setSystemLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSystemStatus();
  }, [checkSystemStatus]);

  const dewPointAnalysis = useMemo(() => {
    const temp = parseFloat(formData.airTemp18);
    const rh = parseFloat(formData.relativeHumidity18);
    if (isNaN(temp) || isNaN(rh) || rh <= 0 || rh > 100) return null;

    const a = 17.27;
    const b = 237.7;
    const alpha = (a * temp) / (b + temp) + Math.log(rh / 100);
    const td = (b * alpha) / (a - alpha);
    const depression = temp - td;

    let risk = RISK_DEFINITIONS.SAFE;
    let label = 'Sin riesgo · Punto de rocío seguro';
    if (td <= 0 && depression <= 2.5) {
      risk = RISK_DEFINITIONS.PREVENTIVE;
      label = 'Precaución · Riesgo de helada blanca (escarcha)';
    } else if (td < 0 && rh < 48) {
      risk = RISK_DEFINITIONS.SEVERE;
      label = 'Helada probable · Riesgo extremo de helada negra (seca)';
    } else if (td <= 2.0) {
      risk = RISK_DEFINITIONS.PREVENTIVE;
      label = 'Precaución · Condición térmica muy fría';
    }

    return {
      dewPoint: formatDecimal(td, 1),
      depression: formatDecimal(depression, 1),
      label,
      risk
    };
  }, [formData.airTemp18, formData.relativeHumidity18]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetManualForm = () => {
    setFormData({
      airTemp18: '',
      relativeHumidity18: '',
      pressure18: '688.0',
      windSpeed18: '1.5',
      windDirection18: '270.0',
      minTempToday: '3.0',
      rrAfternoon: '0.0',
      date: getTodayPeruISO(),
      notes: ''
    });
    setPredictResult(null);
    setPredictMessage({
      type: 'info',
      text: 'Formulario restablecido con la fecha actual de Perú.'
    });
  };

  const handleAdvancedSubmit = async (e) => {
    e.preventDefault();
    setPredictMessage(null);
    if (!formData.airTemp18 || isNaN(Number(formData.airTemp18))) {
      setPredictMessage({ type: 'error', text: 'Ingrese una temperatura válida (TT 18h).' });
      return;
    }
    if (!formData.relativeHumidity18 || isNaN(Number(formData.relativeHumidity18))) {
      setPredictMessage({ type: 'error', text: 'Ingrese una humedad válida (HR 18h).' });
      return;
    }

    setPredictLoading(true);
    try {
      const payload = {
        airTemp18: parseFloat(formData.airTemp18),
        relativeHumidity18: parseFloat(formData.relativeHumidity18),
        pressure18: formData.pressure18 ? parseFloat(formData.pressure18) : null,
        windSpeed18: formData.windSpeed18 ? parseFloat(formData.windSpeed18) : null,
        windDirection18: formData.windDirection18 ? parseFloat(formData.windDirection18) : null,
        minTempToday: formData.minTempToday ? parseFloat(formData.minTempToday) : null,
        date: formData.date || getTodayPeruISO(),
        notes: formData.notes
      };
      const res = await frostPredictionService.predictEvening(payload);
      setPredictResult(res);
      setPredictMessage({
        type: 'success',
        text: `Pronóstico calculado y registrado con ID #${res.id || 'N/A'}.`
      });
    } catch (err) {
      setPredictMessage({
        type: 'error',
        text: err.message || 'No pudimos calcular el pronóstico.'
      });
    } finally {
      setPredictLoading(false);
    }
  };

  const handleRunDemoPreset = async (preset) => {
    await activateDemo(preset);
    navigate('/predict');
  };

  const handleLoadRowIntoAdvancedForm = (row) => {
    const isoDate = `${row.year}-${String(row.month).padStart(2, '0')}-${String(row.day).padStart(2, '0')}`;
    setFormData({
      airTemp18: String(row.tt),
      relativeHumidity18: String(row.hr),
      pressure18: String(row.pp),
      windSpeed18: String(row.ff),
      windDirection18: String(row.dd),
      minTempToday: '2.5',
      rrAfternoon: String(row.rr ?? 0.0),
      date: isoDate,
      notes: `Registro histórico IGP Huancayo (${formatDateDDMMYYYY(isoDate)})`
    });
    setPredictMessage({
      type: 'info',
      text: `Registro del ${formatDateDDMMYYYY(isoDate)} cargado en el formulario manual.`
    });
  };

  const filteredRows = IGP_STATION_EXPLORER_ROWS.filter((r) => {
    if (selectedFilter === 'FROST') return r.scenario.includes('Severa');
    if (selectedFilter === 'YELLOW') return r.scenario.includes('Amarilla');
    if (selectedFilter === 'WARM') return r.scenario.includes('Sin Helada');
    return true;
  });

  const dbConnected = Boolean(healthInfo?.database?.connected);
  const vpsConnected = Boolean(healthInfo?.vpsMlService?.connected || healthInfo?.status === 'online' || healthInfo?.status === 'ok');

  return (
    <PageContainer
      title={TEXTOS.modoTecnico.titulo}
      subtitle={TEXTOS.modoTecnico.subtitulo}
      actions={
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          loading={systemLoading}
          onClick={checkSystemStatus}
        >
          {TEXTOS.acciones.actualizar}
        </Button>
      }
    >
      {/* 1. Estado técnico del sistema */}
      <StaggerBlock index={0}>
        <section className="space-y-3">
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.modoTecnico.estadoTitulo}
          </h2>

          {systemLoading && !healthInfo ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Cargando estado del sistema">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-xl border border-line bg-surface p-4 space-y-2 skeleton-pulse">
                <div className="h-4 w-32 bg-brand-soft rounded-lg" />
                <div className="h-6 w-24 bg-brand-soft rounded-lg" />
              </div>
            ))}
          </div>
        ) : systemError ? (
          <div className="rounded-xl border border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-label text-ink">
              <AlertTriangle className="w-5 h-5 text-brand shrink-0" aria-hidden="true" />
              <span>{systemError}</span>
            </div>
            <Button type="button" variant="secondary" size="sm" icon={RefreshCw} onClick={checkSystemStatus}>
              Reintentar
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KpiCard
              title="Base de datos (BD / PostgreSQL)"
              value={dbConnected ? 'Online' : 'Nube (Respaldo)'}
              subtitle={healthInfo?.database?.provider || 'Persistencia local / nube'}
              icon={Database}
              color="brand"
            />
            <KpiCard
              title="Motor ML / IA (VPS)"
              value={vpsConnected ? `OK${latency.vps ? ` (${latency.vps} ms)` : ''}` : 'Offline'}
              subtitle="heladas-api.astrazynk.pp.ua · Ridge + RF"
              icon={Radio}
              color="brand"
            />
            <KpiCard
              title="Versión y arquitectura"
              value={`v${modelInfo?.serviceVersion || '2.0.0'}`}
              subtitle={modelInfo?.architecture || 'Clean Architecture .NET 8'}
              icon={Cpu}
              color="neutral"
            />
            <KpiCard
              title="Estación base IGP · Open-Meteo"
              value="3,314 msnm"
              subtitle={
                latency.openMeteo
                  ? `Latencia Open-Meteo: ${latency.openMeteo} ms · UBIGEO 120904`
                  : 'Observatorio IGP Huancayo · UBIGEO 120904'
              }
              icon={MapPin}
              color="neutral"
            />
          </div>
        )}
        <MotionPreferenceToggle />
      </section>
      </StaggerBlock>

      {/* 2. Probar con casos de ejemplo (Modo demostración sin guardar en historial) */}
      <StaggerBlock index={1}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-brand shrink-0" aria-hidden="true" />
            <h2 className="text-card font-bold text-ink">
              {TEXTOS.modoTecnico.ejemplosTitulo}
            </h2>
          </div>
          <span className="text-label text-ink-muted">
            {TEXTOS.modoTecnico.ejemplosNota}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRESET_SCENARIOS.map((preset) => {
            const presetRisk = getRiskFromTemp(
              preset.level === 'RED' ? 0 : preset.level === 'YELLOW' ? 1.5 : 4.0
            );
            const PresetIcon = presetRisk.icon;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleRunDemoPreset(preset)}
                className={`min-h-11 p-4 text-left rounded-xl border transition-colors cursor-pointer space-y-2 ${preset.badgeClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-label font-bold flex items-center gap-2">
                    <PresetIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{preset.shortTitle}</span>
                  </span>
                  <span className="text-label font-bold bg-surface text-ink px-2 py-1 rounded-lg border border-line shrink-0">
                    Simular en Hoy
                  </span>
                </div>
                <p className="text-label text-ink">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
      </StaggerBlock>

      {/* 3. Formulario manual de 3 etapas */}
      <StaggerBlock index={2}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div>
            <h2 className="text-card font-bold text-ink">
              {TEXTOS.modoTecnico.formTitulo}
            </h2>
            <p className="text-label text-ink-muted">
              {TEXTOS.modoTecnico.formSubtitulo}
            </p>
          </div>
          <span className="text-label font-bold text-brand bg-brand-soft px-3 py-1 rounded-full border border-line">
            TT · HR · PP · FF · DD · Tmin
          </span>
        </div>

        <form onSubmit={handleAdvancedSubmit} className="space-y-4">
          {/* Etapa 1: Amanecer de hoy */}
          <div className="p-4 rounded-xl border border-line bg-bg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
              <div className="flex items-center gap-2">
                <Sunrise className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                <h3 className="text-body font-bold text-ink">
                  Etapa 1: Amanecer de hoy ({formatearRangoHoras(HORA_12_AM, HORA_7_AM)})
                </h3>
              </div>
              <span className="text-label text-ink-muted">Calor retenido en suelo</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="adv-minTempToday"
                name="minTempToday"
                label="Tmin hoy (amanecer)"
                unit="°C"
                type="number"
                step="0.1"
                min="-20"
                max="35"
                value={formData.minTempToday}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-date"
                name="date"
                label="Fecha de hoy (America/Lima)"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* Etapa 2: Tarde de hoy */}
          <div className="p-4 rounded-xl border border-line bg-bg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                <h3 className="text-body font-bold text-ink">
                  Etapa 2: Tarde de hoy ({formatearRangoHoras(HORA_12_PM, HORA_6_PM)})
                </h3>
              </div>
              <span className="text-label text-ink-muted">Lluvia y parcela</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="adv-rrAfternoon"
                name="rrAfternoon"
                label="RR tarde (lluvia)"
                unit="mm"
                type="number"
                step="0.1"
                min="0"
                max="150"
                value={formData.rrAfternoon}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-notes"
                name="notes"
                label="Lugar o parcela monitoreada"
                type="text"
                value={formData.notes}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* Etapa 3: Corte vespertino 18:00 h */}
          <div className="p-4 rounded-xl border border-brand bg-surface space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                <h3 className="text-body font-bold text-brand">
                  Etapa 3: Mediciones de las {HORA_6_PM}
                </h3>
              </div>
              <span className="text-label font-bold text-brand">Variables principales</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="adv-airTemp18"
                name="airTemp18"
                label="TT 18h (Temperatura del aire)"
                unit="°C"
                type="number"
                step="0.01"
                min="-20"
                max="40"
                required
                value={formData.airTemp18}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-relativeHumidity18"
                name="relativeHumidity18"
                label="HR 18h (Humedad relativa)"
                unit="%"
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                value={formData.relativeHumidity18}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-pressure18"
                name="pressure18"
                label="PP 18h (Presión barométrica)"
                unit="hPa"
                type="number"
                step="0.1"
                min="500"
                max="1100"
                value={formData.pressure18}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-windSpeed18"
                name="windSpeed18"
                label="FF 18h (Velocidad del viento)"
                unit="m/s"
                type="number"
                step="0.01"
                min="0"
                max="50"
                value={formData.windSpeed18}
                onChange={handleInputChange}
              />
              <InputField
                id="adv-windDirection18"
                name="windDirection18"
                label="DD 18h (Dirección del viento)"
                unit="° azimut"
                type="number"
                step="0.1"
                min="0"
                max="360"
                value={formData.windDirection18}
                onChange={handleInputChange}
              />
            </div>

            {dewPointAnalysis && (
              <div className={`p-3 rounded-xl border space-y-1 ${dewPointAnalysis.risk.badgeClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-label font-bold">
                  <span className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{dewPointAnalysis.label}</span>
                  </span>
                  <span>
                    Td: {formatTemp(dewPointAnalysis.dewPoint, 1)} · Depresión: {formatTemp(dewPointAnalysis.depression, 1)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {predictMessage && (
            <FormMessage
              type={predictMessage.type}
              message={predictMessage.text}
              onClose={() => setPredictMessage(null)}
            />
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={predictLoading}
              icon={Sparkles}
            >
              Ejecutar modelo ML
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={RotateCcw}
              onClick={handleResetManualForm}
            >
              Restablecer formulario
            </Button>
          </div>
        </form>

        {predictResult && (
          <div className="p-4 rounded-xl bg-bg border border-brand space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-label font-bold text-ink">
                Resultado del modelo dual (fecha diana: {formatDateDDMMYYYY(predictResult.targetDate)})
              </span>
              <StatusBadge level={predictResult.alertLevel} size="sm" />
            </div>
            <div className={`text-temp font-bold ${getRiskFromTemp(predictResult.predictedTminC).textClass}`}>
              {formatTemp(predictResult.predictedTminC, 2)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-label">
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-ink-muted block">Base Ridge</span>
                <span className="font-bold text-ink">{formatTemp(predictResult.baseRidgeC, 2)}</span>
              </div>
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-ink-muted block">Residual RF</span>
                <span className="font-bold text-brand">
                  {predictResult.residualRfC >= 0
                    ? `+${formatTemp(predictResult.residualRfC, 2)}`
                    : formatTemp(predictResult.residualRfC, 2)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Límites de exclusión geográfica */}
        <div className="border border-line rounded-xl overflow-hidden bg-bg">
          <button
            type="button"
            aria-expanded={showExcludedZones}
            onClick={() => setShowExcludedZones((prev) => !prev)}
            className="w-full min-h-11 px-4 py-2 flex items-center justify-between text-left hover:bg-brand-soft interactive-press cursor-pointer"
          >
            <span className="text-label font-bold text-ink">
              Zonas excluidas del dominio de calibración (puna y selva)
            </span>
            <ChevronDown
              className={`w-4 h-4 text-brand shrink-0 chevron-rotate ${
                showExcludedZones ? 'is-open' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div className={`accordion-panel ${showExcludedZones ? 'is-open' : ''}`}>
            <div className="accordion-inner">
              <div className="p-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface">
                {EXCLUDED_ZONES.map((ex) => (
                  <div key={ex.id} className="p-3 rounded-lg border border-line bg-bg space-y-1 text-label">
                    <div className="flex items-center justify-between gap-2 font-bold text-ink">
                      <span>{ex.name}</span>
                      <span className="text-brand shrink-0">{ex.altitudeRange}</span>
                    </div>
                    <p className="text-ink-muted">{ex.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      </StaggerBlock>

      {/* 4. Explorador de datos históricos EMA - IGP Huancayo */}
      <StaggerBlock index={3}>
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
              <Filter className="w-4 h-4 text-brand" aria-hidden="true" /> Tipo:
            </span>
            {[
              { id: 'ALL', label: 'Todos' },
              { id: 'FROST', label: 'Heladas severas' },
              { id: 'YELLOW', label: 'Alertas tempranas' },
              { id: 'WARM', label: 'Días cálidos' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id)}
                className={`min-h-11 px-3 py-2 rounded-lg text-label transition-colors cursor-pointer ${
                  selectedFilter === f.id
                    ? 'bg-brand text-surface font-bold'
                    : 'bg-bg border border-line text-ink hover:bg-brand-soft font-normal'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center text-label text-ink-muted">
            No hay registros para el filtro seleccionado.
          </div>
        ) : (
          <>
            {/* Móvil y tablet (< 1024 px): tarjetas */}
            <div className="lg:hidden space-y-3">
              {filteredRows.map((r) => {
                const isFrost = r.scenario.includes('Severa');
                const isYellow = r.scenario.includes('Amarilla');
                const risk = isFrost
                  ? RISK_DEFINITIONS.SEVERE
                  : isYellow
                  ? RISK_DEFINITIONS.PREVENTIVE
                  : RISK_DEFINITIONS.SAFE;
                const RiskIcon = risk.icon;
                const dateStr = formatDateDDMMYYYY(`${r.year}-${String(r.month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`);

                return (
                  <article key={r.id} className="rounded-xl border border-line bg-surface p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
                      <div>
                        <div className="text-body font-bold text-ink">{dateStr}</div>
                        <div className="text-label text-ink-muted">{HORA_6_PM}</div>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-label font-bold border ${risk.badgeClass}`}>
                        <RiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{risk.label}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-label">
                      <div className="p-2 rounded-lg bg-bg border border-line">
                        <span className="text-ink-muted block">TT 18h</span>
                        <span className="font-bold text-ink">{formatTemp(r.tt, 2)}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-bg border border-line">
                        <span className="text-ink-muted block">HR 18h</span>
                        <span className="font-bold text-ink">{formatHumidity(r.hr, 1)}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-bg border border-line">
                        <span className="text-ink-muted block">PP 18h</span>
                        <span className="font-bold text-ink">{formatPressure(r.pp, 1)}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-bg border border-line">
                        <span className="text-ink-muted block">FF / DD 18h</span>
                        <span className="font-bold text-ink">{formatWind(r.ff, 2)} · {formatDecimal(r.dd, 1)}°</span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      icon={Play}
                      onClick={() => handleLoadRowIntoAdvancedForm(r)}
                      className="w-full"
                    >
                      Cargar en formulario manual
                    </Button>
                  </article>
                );
              })}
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
                  {filteredRows.map((r) => {
                    const isFrost = r.scenario.includes('Severa');
                    const isYellow = r.scenario.includes('Amarilla');
                    const risk = isFrost
                      ? RISK_DEFINITIONS.SEVERE
                      : isYellow
                      ? RISK_DEFINITIONS.PREVENTIVE
                      : RISK_DEFINITIONS.SAFE;
                    const RiskIcon = risk.icon;
                    const dateStr = formatDateDDMMYYYY(`${r.year}-${String(r.month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`);

                    return (
                      <tr key={r.id} className="hover:bg-brand-soft transition-colors text-ink">
                        <td className="py-3 px-3 font-bold text-ink">{dateStr}</td>
                        <td className="py-3 px-3 text-ink-muted">{HORA_6_PM}</td>
                        <td className="py-3 px-3 font-bold text-ink">{formatTemp(r.tt, 2)}</td>
                        <td className="py-3 px-3 text-ink">{formatHumidity(r.hr, 1)}</td>
                        <td className="py-3 px-3 text-ink-muted">{formatPressure(r.pp, 1)}</td>
                        <td className="py-3 px-3 text-ink-muted">{formatWind(r.ff, 2)}</td>
                        <td className="py-3 px-3 text-ink-muted">{formatDecimal(r.dd, 1)}°</td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-label font-bold border ${risk.badgeClass}`}>
                            <RiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{risk.label}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            icon={Play}
                            onClick={() => handleLoadRowIntoAdvancedForm(r)}
                          >
                            Cargar
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      </StaggerBlock>

      {/* 5. Historial técnico completo y exportación CSV */}
      <StaggerBlock index={4}>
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
              onClick={handleExportCsv}
            >
              {TEXTOS.acciones.exportarCsv}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              loading={techHistoryLoading}
              onClick={loadTechHistory}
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
            <Button type="button" variant="secondary" size="sm" icon={RefreshCw} onClick={loadTechHistory}>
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
      </StaggerBlock>
    </PageContainer>
  );
}
