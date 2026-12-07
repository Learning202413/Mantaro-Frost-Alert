import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ImmersiveReader from '../components/ImmersiveReader';
import StaggerBlock from '../components/StaggerBlock';
import RazonesPronostico from '../components/RazonesPronostico';
import { useStation } from '../context/StationContext';
import { useSettings } from '../hooks/useSettings';
import { useMotionSettings, useCountUpTemp } from '../utils/motion';
import { construirGuionLectura } from '../utils/lecturaVoz';
import { frostPredictionService } from '../services/frostPredictionService';
import {
  MANTARO_CORRIDOR_ZONES,
  weatherService,
  getFriendlyZoneName
} from '../services/weatherService';
import {
  FROST_RISK_THRESHOLDS,
  RISK_DEFINITIONS,
  getRiskFromTemp
} from '../constants/riskThresholds';
import { getRecomendacionesPorNivel } from '../data/recomendaciones';
import { TEXTOS } from '../i18n/textos.es';
import {
  NBSP,
  formatTemp,
  formatElevation,
  formatThresholdTemp,
  formatDateShort,
  formatDateDDMMYYYY,
  formatTime12h,
  formatDateTimeCommaPeru,
  getTodayPeruISO,
  getTimeWindowPeru
} from '../utils/formatters';
import {
  MapPin,
  Clock,
  Droplets,
  Shield,
  Eye,
  Sprout,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  AlertTriangle,
  WifiOff,
  Copy,
  Check,
  X,
  Wrench,
  Sparkles,
  Volume2
} from 'lucide-react';

const LAST_TODAY_CACHE_KEY = 'mantaro_today_last_prediction_cache';

const ICON_MAP = {
  droplets: Droplets,
  shield: Shield,
  eye: Eye,
  sprout: Sprout,
  check: CheckCircle2
};

function getCachedTodayPredictions() {
  try {
    return JSON.parse(localStorage.getItem(LAST_TODAY_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveCachedTodayPrediction(zoneId, entry) {
  try {
    const existing = getCachedTodayPredictions();
    existing[zoneId] = entry;
    localStorage.setItem(LAST_TODAY_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function mapHistoryItemToEntry(item, { isYesterday = false } = {}) {
  return {
    result: {
      id: item.id || item.Id,
      cutoffDate: item.cutoffDate || item.CutoffDate,
      targetDate: item.targetDate || item.TargetDate,
      predictedTminC: Number(
        item.predictedTmin ?? item.predictedTminC ?? item.PredictedTmin ?? 0
      ),
      alertLevel: item.alertLevel || item.AlertLevel || 'GREEN',
      createdAt: item.createdAt || item.CreatedAt
    },
    inputs: {
      airTemp18: item.airTemp18 ?? item.AirTemp18,
      relativeHumidity18: item.relativeHumidity18 ?? item.RelativeHumidity18,
      windSpeed18: item.windSpeed18 ?? item.WindSpeed18,
      minTempToday: item.minTempToday ?? item.MinTempToday,
      rrAfternoon: null
    },
    savedAt: item.createdAt || item.CreatedAt || new Date().toISOString(),
    isYesterday,
    isEarlyProjection: false
  };
}

function findSavedDawnForecast(history, todayPeru, zoneObj) {
  if (!Array.isArray(history) || history.length === 0) return null;
  const realRecords = history.filter((item) => {
    if (item?.isDemo) return false;
    const notes = String(item?.notes || item?.Notes || '').toLowerCase();
    return !notes.includes('demostración');
  });

  // Priorizar pronóstico calculado antes de hoy (lectura de ayer a las 6:00 p. m.)
  const pastCutoffs = realRecords.filter((item) => {
    const cutoff = item.cutoffDate || item.CutoffDate || '';
    return cutoff && cutoff < todayPeru;
  });

  const friendlyLower = getFriendlyZoneName(zoneObj).toLowerCase();
  const zoneMatch = pastCutoffs.find((item) => {
    const notes = String(item?.notes || item?.Notes || '').toLowerCase();
    if (zoneObj.id === 'chupaca') {
      return notes.includes('chupaca') || notes.includes('observatorio igp');
    }
    return notes.includes(friendlyLower);
  });

  return zoneMatch || pastCutoffs[0] || null;
}

function AnimatedStatusIcon({ riskCode, FallbackIcon }) {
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

export default function PredictEvening() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    stationWeather,
    isOnline,
    refreshCorridorWeather,
    demoState
  } = useStation();

  const [showZonePicker, setShowZonePicker] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [expandedRecId, setExpandedRecId] = useState(null);
  const [expandedGlossaryKey, setExpandedGlossaryKey] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReaderModal, setShowReaderModal] = useState(false);
  const [showEarlyEstimate, setShowEarlyEstimate] = useState(false);
  const [copied, setCopied] = useState(false);
  const { settings } = useSettings();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [predictionEntry, setPredictionEntry] = useState(null);
  const [dawnEntry, setDawnEntry] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const inFlightKeyRef = useRef(null);
  const { reducedMotion } = useMotionSettings();
  const [canCountUp, setCanCountUp] = useState(() => {
    try {
      return sessionStorage.getItem('qasa_temp_counted_zone') !== selectedZoneId;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!showZonePicker) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowZonePicker(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showZonePicker]);

  const timeWindow = useMemo(() => getTimeWindowPeru(nowMs), [nowMs]);
  const { period, countdown } = timeWindow;
  const friendlyZoneName = getFriendlyZoneName(selectedZone);

  const loadTodayForecast = useCallback(
    async (zoneId, { forceEarlyProjection = false } = {}) => {
      const flightKey = `${zoneId}-${forceEarlyProjection}`;
      if (inFlightKeyRef.current === flightKey) return;
      inFlightKeyRef.current = flightKey;
      setLoading(true);
      setErrorMsg(null);

      const todayPeru = getTodayPeruISO();
      const currentWindow = getTimeWindowPeru();
      const zoneObj =
        MANTARO_CORRIDOR_ZONES.find((z) => z.id === zoneId) || MANTARO_CORRIDOR_ZONES[0];
      const cacheMap = getCachedTodayPredictions();
      const cachedForZone = cacheMap[zoneId] || cacheMap._latest || null;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (cachedForZone) {
          setPredictionEntry({ ...cachedForZone, fromOfflineCache: true });
        }
        setErrorMsg(TEXTOS.hoy.sinConexionError);
        setLoading(false);
        inFlightKeyRef.current = null;
        return;
      }

      try {
        if (currentWindow.period !== 'EVENING' && !forceEarlyProjection) {
          const history = await frostPredictionService.getPredictionHistory().catch(() => []);
          const savedDawn = findSavedDawnForecast(history, todayPeru, zoneObj);

          if (savedDawn) {
            const entry = mapHistoryItemToEntry(savedDawn, { isYesterday: true });
            setDawnEntry(entry);
            setPredictionEntry(entry);
            setLoading(false);
            inFlightKeyRef.current = null;
            return;
          }

          if (currentWindow.period === 'DAYTIME') {
            setDawnEntry(cachedForZone || null);
            setPredictionEntry(cachedForZone || null);
            setLoading(false);
            inFlightKeyRef.current = null;
            return;
          }
        }

        const weatherData =
          stationWeather[zoneId] || (await weatherService.getLiveWeatherForZone(zoneId));
        const payload = {
          airTemp18: weatherData.TT_18,
          relativeHumidity18: weatherData.HR_18,
          pressure18: weatherData.PP_18,
          windSpeed18: weatherData.FF_18,
          windDirection18: weatherData.DD_18,
          minTempToday: weatherData.T_min_today,
          date: weatherData.date || todayPeru,
          notes: `${TEXTOS.hoy.titulo} · ${getFriendlyZoneName(zoneObj)}`
        };

        const res = await frostPredictionService.predictEvening(payload);
        const entry = {
          result: res,
          inputs: {
            ...payload,
            rrAfternoon: weatherData.RR_afternoon ?? 0
          },
          savedAt: new Date().toISOString(),
          isYesterday: false,
          isEarlyProjection: currentWindow.period !== 'EVENING'
        };

        saveCachedTodayPrediction(zoneId, entry);
        saveCachedTodayPrediction('_latest', entry);
        setPredictionEntry(entry);
      } catch {
        if (cachedForZone) {
          setPredictionEntry({ ...cachedForZone, fromOfflineCache: true });
        }
        setErrorMsg(TEXTOS.hoy.errorActualizar);
      } finally {
        setLoading(false);
        inFlightKeyRef.current = null;
      }
    },
    [stationWeather]
  );

  useEffect(() => {
    if (demoState.active) {
      setLoading(false);
      setErrorMsg(null);
      return;
    }

    if (location.state?.zone?.id && location.state.zone.id !== selectedZoneId) {
      setSelectedZoneId(location.state.zone.id);
      return;
    }

    loadTodayForecast(selectedZoneId, { forceEarlyProjection: showEarlyEstimate });
  }, [
    demoState.active,
    selectedZoneId,
    location.state,
    setSelectedZoneId,
    loadTodayForecast,
    showEarlyEstimate
  ]);

  const handleSelectZone = async (zoneId) => {
    setShowZonePicker(false);
    if (zoneId !== selectedZoneId) {
      setCanCountUp(true);
    }
    setSelectedZoneId(zoneId);
    if (!demoState.active) {
      await loadTodayForecast(zoneId, {
        forceEarlyProjection: period === 'EVENING' || showEarlyEstimate
      });
    }
  };

  const handleRetry = () => {
    refreshCorridorWeather();
    loadTodayForecast(selectedZoneId, {
      forceEarlyProjection: period === 'EVENING' || showEarlyEstimate
    });
  };

  const activeEntry = useMemo(() => {
    if (demoState.active) {
      if (demoState.loading || !demoState.result) return null;
      return {
        result: demoState.result,
        inputs: demoState.preset?.data || null,
        savedAt: demoState.result.createdAt,
        isYesterday: false,
        isEarlyProjection: false,
        isDemo: true
      };
    }
    return predictionEntry;
  }, [demoState, predictionEntry]);

  const isCardLoading = demoState.active ? demoState.loading : loading;
  const activeResult = activeEntry?.result || null;
  const activeInputs = activeEntry?.inputs || null;
  const activeRisk = activeResult ? getRiskFromTemp(activeResult.predictedTminC) : null;
  const RiskIcon = activeRisk?.icon;

  // Sin riesgo muestra máximo 2 recomendaciones; Precaución / Helada probable hasta 3
  const maxRecommendations = activeRisk?.code === 'SAFE' ? 2 : 3;
  const recomendaciones = useMemo(
    () => (activeRisk ? getRecomendacionesPorNivel(activeRisk.code).slice(0, maxRecommendations) : []),
    [activeRisk, maxRecommendations]
  );

  const isDawnActive = !demoState.active && period === 'DAWN' && !activeEntry?.isEarlyProjection;

  const periodSmallLabel = isDawnActive
    ? TEXTOS.riesgo.etiquetaEstaMadrugada
    : TEXTOS.riesgo.etiquetaEstaNoche;

  const answerTitle = useMemo(() => {
    if (!activeRisk) return '';
    return isDawnActive
      ? TEXTOS.riesgo.titularEstaMadrugada[activeRisk.code]
      : TEXTOS.riesgo.titularEstaNoche[activeRisk.code];
  }, [activeRisk, isDawnActive]);

  const readerPhrases = useMemo(() => {
    if (!activeResult || !activeRisk) return [];
    return construirGuionLectura({
      zona: friendlyZoneName,
      esMadrugada: isDawnActive,
      nivelRiesgo: activeRisk.label,
      temperaturaMinC: activeResult.predictedTminC,
      horaMasFria: TEXTOS.app.horaMinimaAmanecer,
      margenErrorC: 0.9,
      recomendaciones
    });
  }, [activeResult, activeRisk, friendlyZoneName, isDawnActive, recomendaciones]);

  const dataOriginPill = useMemo(() => {
    if (activeEntry?.isDemo) {
      return TEXTOS.hoy.conDatosPildora('ejemplo', TEXTOS.app.horaClaveLectura);
    }
    if (period === 'DAWN' || activeEntry?.isYesterday) {
      return TEXTOS.hoy.conDatosPildora('ayer', TEXTOS.app.horaClaveLectura);
    }
    const todayPeru = getTodayPeruISO();
    const cutoff = activeResult?.cutoffDate;
    if (cutoff && cutoff !== todayPeru) {
      return TEXTOS.hoy.conDatosPildora(formatDateDDMMYYYY(cutoff), TEXTOS.app.horaClaveLectura);
    }
    return TEXTOS.hoy.conDatosPildora('hoy', TEXTOS.app.horaClaveLectura);
  }, [activeEntry, activeResult?.cutoffDate, period]);

  const whatCanHappen = activeRisk ? TEXTOS.riesgo.quePuedePasar[activeRisk.code] : '';

  const cutoffFormatted = activeResult?.cutoffDate
    ? `${formatDateShort(`${activeResult.cutoffDate}T12:00:00-05:00`)}, ${TEXTOS.app.horaClaveLectura}`
    : dataOriginPill;

  const modalRiskChips = [
    {
      def: RISK_DEFINITIONS.SEVERE,
      text: `${TEXTOS.mapa.heladaCorta} ≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.SEVERE_MAX_C)}`
    },
    {
      def: RISK_DEFINITIONS.PREVENTIVE,
      text: `${TEXTOS.riesgo.precaucion} ≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`
    },
    {
      def: RISK_DEFINITIONS.SAFE,
      text: `${TEXTOS.riesgo.sinRiesgo} >${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`
    }
  ];

  const handleCopySummary = () => {
    if (!activeResult || !activeRisk) return;
    const summaryText = TEXTOS.hoy.resumenWhatsApp({
      zona: friendlyZoneName,
      titular: answerTitle,
      temp: formatTemp(activeResult.predictedTminC, 1),
      acciones: recomendaciones.map((r) => r.texto)
    });

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const savedAtRef = activeEntry?.savedAt || null;
  const dawnFallback = dawnEntry || activeEntry;
  const isDaytimeSummaryOnly = !demoState.active && period === 'DAYTIME' && !showEarlyEstimate;

  useEffect(() => {
    if (
      !isCardLoading &&
      !isDaytimeSummaryOnly &&
      activeResult?.predictedTminC != null &&
      !activeEntry?.fromOfflineCache &&
      !reducedMotion &&
      canCountUp
    ) {
      try {
        sessionStorage.setItem('qasa_temp_counted_zone', selectedZoneId);
      } catch {
        // Ignorar errores de almacenamiento
      }
    }
  }, [
    isCardLoading,
    isDaytimeSummaryOnly,
    activeResult?.predictedTminC,
    activeEntry?.fromOfflineCache,
    reducedMotion,
    canCountUp,
    selectedZoneId
  ]);

  const displayedTmin = useCountUpTemp(activeResult?.predictedTminC, {
    enabled:
      !reducedMotion &&
      !isCardLoading &&
      !isDaytimeSummaryOnly &&
      !activeEntry?.fromOfflineCache &&
      canCountUp &&
      activeResult?.predictedTminC != null,
    triggerKey: `${selectedZoneId}`
  });
  const dividerColor = activeRisk
    ? `color-mix(in srgb, ${activeRisk.borderToken} 28%, transparent)`
    : 'var(--color-border)';

  // Botón compacto "Cambiar zona" a la derecha del encabezado de página
  const zoneSelector = (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowZonePicker((prev) => !prev)}
        aria-expanded={showZonePicker}
        aria-haspopup="dialog"
        className="min-h-11 px-3 py-2 rounded-lg bg-surface border border-line-strong hover:bg-brand-soft inline-flex items-center gap-2 text-label font-bold text-ink transition-colors cursor-pointer"
      >
        <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
        <span>{TEXTOS.acciones.cambiarZona}</span>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted shrink-0 chevron-rotate ${
            showZonePicker ? 'is-open' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {showZonePicker && (
        <>
          <div
            className="fixed inset-0 z-40 bg-backdrop md:bg-transparent"
            onClick={() => setShowZonePicker(false)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label={TEXTOS.hoy.elegirZonaTitulo}
            className="fixed inset-x-0 bottom-0 top-10 z-50 rounded-t-2xl border-t border-line bg-surface p-4 flex flex-col gap-3 overflow-y-auto md:absolute md:inset-auto md:top-full md:left-0 lg:left-auto lg:right-0 md:mt-2 md:w-80 md:max-h-96 md:rounded-xl md:border md:p-4 qw-zone-popover"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <div>
                <h2 className="text-card font-bold text-ink">{TEXTOS.hoy.elegirZonaTitulo}</h2>
                <p className="text-label text-ink-muted">{TEXTOS.hoy.zonasSugeridas}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowZonePicker(false)}
                aria-label={TEXTOS.acciones.cerrarLista}
                className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-brand-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {MANTARO_CORRIDOR_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId;
                const zoneLabel = getFriendlyZoneName(zone);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone.id)}
                    className={`min-h-11 p-3 text-left rounded-xl border flex items-center justify-between gap-2 interactive-press cursor-pointer ${
                      isSelected
                        ? 'bg-brand-soft border-brand-ink text-brand-ink font-bold'
                        : 'bg-bg border-line-strong text-ink hover:bg-brand-soft font-normal'
                    }`}
                  >
                    <div>
                      <div className="text-body font-bold">{zoneLabel}</div>
                      <div className="text-label text-ink-muted">
                        {zone.province} · {zone.department}
                      </div>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <PageContainer
      title={TEXTOS.hoy.titulo}
      subtitle={TEXTOS.hoy.subtitulo}
      actions={zoneSelector}
    >
      {/* Aviso humano sin conexión o error (con fecha y hora del último pronóstico) */}
      {!demoState.active && errorMsg && (
        <section
          role="status"
          className="bg-surface border border-line rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-2 text-label text-ink">
            {!isOnline ? (
              <WifiOff className="w-5 h-5 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="font-bold text-ink">{errorMsg}</p>
              {activeEntry?.savedAt && (
                <p className="text-ink-muted">
                  {TEXTOS.hoy.ultimoRegistroGuardado(
                    formatDateDDMMYYYY(activeEntry.savedAt),
                    formatTime12h(activeEntry.savedAt)
                  )}
                </p>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={RefreshCw}
            onClick={handleRetry}
            className="self-start sm:self-auto shrink-0"
          >
            {TEXTOS.acciones.reintentar}
          </Button>
        </section>
      )}

      {/* Ventana 06:00 a 17:59: pronóstico en espera + bloque secundario de la madrugada pasada */}
      {isDaytimeSummaryOnly ? (
        <div className="space-y-4 sm:space-y-6">
          <StaggerBlock index={0}>
            <section className="rounded-xl border border-brand-ink bg-brand-soft p-4 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-3">
                <Clock className="w-6 h-6 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-card font-bold text-ink">
                    {TEXTOS.hoy.listoALas6pm}
                  </h2>
                  <p className="text-body font-bold text-brand-ink">
                    {countdown.text}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                size="md"
                icon={Sparkles}
                onClick={() => setShowEarlyEstimate(true)}
                className="self-start md:self-auto shrink-0"
              >
                {TEXTOS.hoy.verEstimacionAdelantada}
              </Button>
            </section>
          </StaggerBlock>

          {dawnFallback?.result && (
            <StaggerBlock index={1}>
              <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-body font-bold text-ink">
                    {TEXTOS.hoy.madrugadaDeHoy(formatTemp(dawnFallback.result.predictedTminC, 1))}
                  </p>
                  <p className="text-label text-ink-muted">
                    {TEXTOS.hoy.conDatosPildora('ayer', TEXTOS.app.horaClaveLectura)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 qw-action-group">
                  {settings.reader.enabled && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      icon={Volume2}
                      onClick={() => setShowReaderModal(true)}
                    >
                      {TEXTOS.acciones.escuchar}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowDetailsModal(true)}
                  >
                    {TEXTOS.acciones.verDetallesPronostico}
                  </Button>
                </div>
              </section>
            </StaggerBlock>
          )}
        </div>
      ) : isCardLoading ? (
        /* Esqueleto con la forma exacta del nuevo layout */
        <div className="space-y-4 sm:space-y-6 skeleton-pulse" aria-label="Cargando pronóstico de hoy">
          <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
              <div className="space-y-2">
                <div className="h-4 w-28 bg-brand-soft rounded-lg" />
                <div className="h-7 w-40 bg-brand-soft rounded-lg" />
              </div>
              <div className="h-7 w-48 bg-brand-soft rounded-full" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-[1.2fr_1fr_1fr] gap-4">
              <div className="col-span-2 sm:col-span-1 space-y-2">
                <div className="h-4 w-28 bg-brand-soft rounded-lg" />
                <div className="h-12 w-36 bg-brand-soft rounded-lg" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-24 bg-brand-soft rounded-lg" />
                <div className="h-7 w-28 bg-brand-soft rounded-lg" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-brand-soft rounded-lg" />
                <div className="h-7 w-24 bg-brand-soft rounded-lg" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
              <div className="h-6 w-48 bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
            </div>
            <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
              <div className="h-6 w-48 bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
            </div>
          </div>
        </div>
      ) : activeResult && activeRisk ? (
        <div className="space-y-4 sm:space-y-6">
          {!demoState.active && period === 'DAYTIME' && showEarlyEstimate && (
            <div className="rounded-xl border border-brand-ink bg-brand-soft px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-label font-bold text-ink">
                {TEXTOS.hoy.etiquetaAdelantada} · {countdown.text}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowEarlyEstimate(false)}
              >
                {TEXTOS.hoy.ocultarEstimacionAdelantada}
              </Button>
            </div>
          )}

          {/* Bloque 1: Tarjeta de respuesta en 2 filas + nota secundaria debajo */}
          <StaggerBlock index={0} className="space-y-2">
            <section
              key={`answer-${selectedZoneId}-${activeRisk.code}`}
              className={`rounded-xl border-2 p-4 sm:p-6 space-y-3 sm:space-y-4 ${activeRisk.badgeClass} ${
                activeRisk.code === 'SEVERE' ? 'frost-card-pulse' : ''
              }`}
            >
              {/* Fila superior: icono + etiqueta/riesgo a la izquierda, píldora de origen a la derecha */}
              <div
                className="flex flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b"
                style={{ borderColor: dividerColor }}
              >
                <div className="flex items-center gap-3">
                  <AnimatedStatusIcon
                    key={`${selectedZoneId}-${activeRisk.code}`}
                    riskCode={activeRisk.code}
                    FallbackIcon={RiskIcon}
                  />
                  <div>
                    <div className="text-label">{periodSmallLabel}</div>
                    <h2 className="text-page font-bold">{activeRisk.label}</h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeEntry?.isDemo && (
                    <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                      {TEXTOS.hoy.ejemploDemo}
                    </span>
                  )}
                  {!activeEntry?.isDemo && activeEntry?.isEarlyProjection && (
                    <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                      {TEXTOS.hoy.etiquetaAdelantada}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                    {dataOriginPill}
                  </span>
                </div>
              </div>

              {/* Fila inferior: 3 celdas (1.2fr 1fr 1fr en >=640px; temperatura arriba y 2 columnas abajo en móvil) */}
              <div className="grid grid-cols-2 sm:grid-cols-[1.2fr_1fr_1fr] items-stretch">
                {/* a) Mínima esperada */}
                <div
                  className="col-span-2 sm:col-span-1 pb-2 sm:pb-0 sm:pr-4 border-b sm:border-b-0 sm:border-r flex flex-col justify-between gap-1 sm:gap-2"
                  style={{ borderColor: dividerColor }}
                >
                  <span className="text-label">{TEXTOS.hoy.minimaEsperadaLabel}</span>
                  <div
                    className="text-temp font-bold"
                    aria-label={formatTemp(activeResult.predictedTminC, 1)}
                  >
                    {formatTemp(displayedTmin ?? activeResult.predictedTminC, 1)}
                  </div>
                </div>

                {/* b) Hora más fría */}
                <div
                  className="pt-2 sm:pt-0 pr-3 sm:px-4 border-r flex flex-col justify-between gap-1 sm:gap-2"
                  style={{ borderColor: dividerColor }}
                >
                  <span className="text-label">{TEXTOS.hoy.horaMasFriaLabel}</span>
                  <div className="text-page font-bold">
                    {TEXTOS.app.horaMinimaAmanecer}
                  </div>
                </div>

                {/* c) Margen típico de error */}
                <div className="pt-2 sm:pt-0 pl-3 sm:pl-4 flex flex-col justify-between gap-1 sm:gap-2">
                  <span className="text-label">{TEXTOS.hoy.margenErrorLabel}</span>
                  <div className="text-page font-bold">
                    {TEXTOS.hoy.margenValorCorto}
                  </div>
                </div>
              </div>

              {settings.reader.enabled && (
                <div
                  className="pt-3 border-t flex flex-wrap items-center justify-end gap-2 qw-action-group"
                  style={{ borderColor: dividerColor }}
                >
                  <button
                    type="button"
                    onClick={() => setShowReaderModal(true)}
                    className="min-h-12 px-4 py-2 rounded-lg bg-surface hover:bg-brand-soft text-ink border border-line-strong font-bold text-body inline-flex items-center justify-center gap-2 interactive-press hover-lift cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
                    <span>{TEXTOS.acciones.escuchar}</span>
                  </button>
                </div>
              )}
            </section>

            {/* Nota de próximo pronóstico fuera de la tarjeta */}
            {isDawnActive && (
              <p className="text-label text-ink-muted">
                {TEXTOS.hoy.nuevoPronosticoHoy6pm}
              </p>
            )}
          </StaggerBlock>

          {/* Segunda fila: dos tarjetas de igual altura sin huecos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch">
            {/* Tarjeta a) "Qué hacer esta noche" */}
            <StaggerBlock index={1} className="h-full">
              <section className="h-full rounded-xl border border-line bg-surface p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <h2 className="text-card font-bold text-ink">
                    {TEXTOS.hoy.queHacerTitulo}
                  </h2>

                  <ul className="divide-y divide-line">
                    {recomendaciones.map((rec) => {
                      const ActionIcon = ICON_MAP[rec.icono] || CheckCircle2;
                      const isOpen = expandedRecId === rec.id;
                      return (
                        <li key={rec.id}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedRecId((prev) => (prev === rec.id ? null : rec.id))
                            }
                            className="w-full min-h-11 py-3 px-2 flex items-center justify-between gap-3 text-left hover:bg-brand-soft rounded-lg interactive-press cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                                <ActionIcon className="w-4 h-4" aria-hidden="true" />
                              </div>
                              <span className="text-body font-normal text-ink">
                                {rec.texto}
                              </span>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-ink-muted shrink-0 chevron-rotate ${
                                isOpen ? 'is-open' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <div className={`accordion-panel ${isOpen ? 'is-open' : ''}`}>
                            <div className="accordion-inner">
                              <div className="px-2 pb-3 text-label text-ink-muted">
                                <strong className="text-ink">{TEXTOS.hoy.motivoPrefijo}</strong> {rec.motivo}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <p className="text-label text-ink-muted pt-3 border-t border-line">
                  {TEXTOS.riesgo.sugerenciasGeneralesPie}
                </p>
              </section>
            </StaggerBlock>

            {/* Tarjeta b) "¿Por qué lo decimos?" (siempre abierta en escritorio, acordeón en móvil; sin botón Ver detalles) */}
            <StaggerBlock index={2} className="h-full">
              <section className="h-full rounded-xl border border-line bg-surface p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {/* Encabezado acordeón solo móvil/tablet */}
                  <button
                    type="button"
                    aria-expanded={showWhy}
                    onClick={() => setShowWhy((prev) => !prev)}
                    className="lg:hidden w-full min-h-11 flex items-center justify-between gap-2 text-left rounded-lg hover:bg-brand-soft px-2 py-1 interactive-press cursor-pointer"
                  >
                    <span className="text-card font-bold text-ink">
                      {TEXTOS.razones.titulo}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-brand-ink shrink-0 chevron-rotate ${
                        showWhy ? 'is-open' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Encabezado fijo en escritorio (>= 1024 px) */}
                  <h2 className="hidden lg:block text-card font-bold text-ink">
                    {TEXTOS.razones.titulo}
                  </h2>

                  {/* Mismo componente compartido de razones que usa el modal */}
                  <div className={`lg:hidden accordion-panel ${showWhy ? 'is-open' : ''}`}>
                    <div className="accordion-inner">
                      <RazonesPronostico inputs={activeInputs} />
                    </div>
                  </div>
                  <div className="hidden lg:block">
                    <RazonesPronostico inputs={activeInputs} />
                  </div>
                </div>
              </section>
            </StaggerBlock>
          </div>

          {/* Botón único secundario de ancho completo debajo de las dos tarjetas */}
          <StaggerBlock index={3}>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setShowDetailsModal(true)}
              className="w-full"
            >
              {TEXTOS.acciones.verDetallesPronostico}
            </Button>
          </StaggerBlock>
        </div>
      ) : (
        <section className="bg-surface border border-line rounded-xl p-6 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-brand-ink mx-auto" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.hoy.sinDatosDisponibles}
          </h2>
          <p className="text-label text-ink-muted">
            {TEXTOS.hoy.reintentarAyuda(friendlyZoneName)}
          </p>
          <div className="flex justify-center">
            <Button type="button" variant="primary" size="md" icon={RefreshCw} onClick={handleRetry}>
              {TEXTOS.acciones.reintentar}
            </Button>
          </div>
        </section>
      )}

      {/* Capa 2 – Modal reutilizable "Detalles del aviso de hoy" */}
      <Modal
        isOpen={Boolean(showDetailsModal && activeResult && activeRisk)}
        onClose={() => setShowDetailsModal(false)}
        title={TEXTOS.hoy.modalTitulo}
        closeLabel={TEXTOS.acciones.cerrar}
        footer={
          <div className="flex flex-col sm:flex-row gap-3 qw-action-group">
            <span className="sr-only" aria-live="polite">
              {copied ? TEXTOS.acciones.resumenCopiado : ''}
            </span>
            <Button
              type="button"
              variant={copied ? 'secondary' : 'primary'}
              size="md"
              icon={copied ? Check : Copy}
              iconClassName={copied ? 'check-scale-in' : ''}
              onClick={handleCopySummary}
              className="w-full sm:flex-1 min-h-12"
            >
              {copied ? TEXTOS.acciones.resumenCopiado : TEXTOS.acciones.copiarWhatsApp}
            </Button>

            {settings.reader.enabled && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                icon={Volume2}
                onClick={() => setShowReaderModal(true)}
                className="w-full sm:w-auto min-h-12"
              >
                {TEXTOS.acciones.escuchar}
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={Wrench}
              onClick={() => {
                setShowDetailsModal(false);
                navigate('/explorer');
              }}
              className="w-full sm:w-auto min-h-12"
            >
              {TEXTOS.acciones.irModoTecnico}
            </Button>
          </div>
        }
      >
        {activeResult && activeRisk && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {/* Columna izquierda */}
            <div className="space-y-3">
              {/* Qué puede pasar con este nivel */}
              <section className={`p-3 rounded-xl border space-y-1 ${activeRisk.badgeClass}`}>
                <h3 className="text-label font-bold">
                  {TEXTOS.hoy.detalleQuePuedePasar}
                </h3>
                <p className="text-body font-bold">
                  {whatCanHappen}
                </p>
              </section>

              {/* Qué tan seguros estamos */}
              <section className="p-3 rounded-xl bg-bg border border-line space-y-1">
                <h3 className="text-label font-bold text-ink">
                  {TEXTOS.hoy.detalleSeguridad}
                </h3>
                <p className="text-card font-bold text-brand-ink">
                  {TEXTOS.app.margenError}
                </p>
                <p className="text-label text-ink-muted">
                  {TEXTOS.hoy.explicacionMargenError}
                </p>
              </section>

              {/* Por qué decimos este riesgo (mismo componente compartido de Hoy) */}
              <section className="p-3 rounded-xl bg-surface border border-line space-y-2">
                <h3 className="text-card font-bold text-ink">
                  {TEXTOS.hoy.detalleRazones}
                </h3>
                <RazonesPronostico inputs={activeInputs} includeRain={false} />
              </section>
            </div>

            {/* Columna derecha */}
            <div className="space-y-3">
              {/* Cuándo se actualizó y con qué datos (filas etiqueta/valor) */}
              <section className="p-3 rounded-xl bg-bg border border-line space-y-2">
                <h3 className="text-label font-bold text-ink">
                  {TEXTOS.hoy.detalleActualizacion}
                </h3>
                <dl className="divide-y divide-line text-label">
                  <div className="py-2 flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">{TEXTOS.hoy.campoZona}</dt>
                    <dd className="font-bold text-ink text-right">
                      {friendlyZoneName} ({formatElevation(selectedZone.elevation)})
                    </dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">{TEXTOS.hoy.campoReferencia}</dt>
                    <dd className="font-bold text-ink text-right">{selectedZone.name}</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">{TEXTOS.hoy.campoLecturaUsada}</dt>
                    <dd className="font-bold text-ink text-right">{cutoffFormatted}</dd>
                  </div>
                  {savedAtRef && (
                    <div className="py-2 flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">{TEXTOS.hoy.campoGuardado}</dt>
                      <dd className="font-bold text-ink text-right">
                        {formatDateTimeCommaPeru(savedAtRef)}
                      </dd>
                    </div>
                  )}
                  <div className="py-2 flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">{TEXTOS.hoy.campoFuente}</dt>
                    <dd className="font-bold text-ink text-right">{TEXTOS.hoy.fuenteDatosSimple}</dd>
                  </div>
                </dl>
              </section>

              {/* Niveles de temperatura: chips adaptables al contenido (sin desbordes) */}
              <section className="p-3 rounded-xl bg-bg border border-line space-y-2">
                <h3 className="text-label font-bold text-ink">
                  {TEXTOS.hoy.detalleUmbrales}
                </h3>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 text-label">
                  {modalRiskChips.map(({ def, text }) => {
                    const ChipIcon = def.icon;
                    return (
                      <span
                        key={def.code}
                        className={`inline-flex items-center justify-start sm:justify-center gap-1.5 px-2.5 py-2 rounded-lg border font-bold whitespace-nowrap ${def.badgeClass}`}
                      >
                        <ChipIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{text}</span>
                      </span>
                    );
                  })}
                </div>
              </section>

              {/* Palabras que usamos: lista acordeón de 3 filas (44 px) */}
              <section className="p-3 rounded-xl bg-surface border border-line space-y-2">
                <h3 className="text-label font-bold text-ink">
                  {TEXTOS.hoy.detallePalabrasUsamos}
                </h3>
                <ul className="divide-y divide-line">
                  {['helada', 'humedad', 'vientoCalmo'].map((key) => {
                    const entry = TEXTOS.glosario[key];
                    const isExpanded = expandedGlossaryKey === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedGlossaryKey((prev) => (prev === key ? null : key))
                          }
                          className="w-full min-h-11 py-2 px-1 flex items-center justify-between gap-2 text-left hover:bg-brand-soft rounded-lg interactive-press cursor-pointer"
                        >
                          <span className="text-label font-bold text-ink">
                            {entry.titulo}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-ink-muted shrink-0 chevron-rotate ${
                              isExpanded ? 'is-open' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <div className={`accordion-panel ${isExpanded ? 'is-open' : ''}`}>
                          <div className="accordion-inner">
                            <p className="px-1 pb-2 text-label text-ink-muted">
                              {entry.texto}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          </div>
        )}
      </Modal>

      <ImmersiveReader
        isOpen={showReaderModal}
        onClose={() => setShowReaderModal(false)}
        frases={readerPhrases}
      />
    </PageContainer>
  );
}
