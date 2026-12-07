import React, { useState, useEffect, useCallback, useMemo, useRef, Suspense, lazy } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  RefreshCw,
  AlertTriangle,
  WifiOff,
  Sparkles,
  Volume2
} from 'lucide-react';
import PageContainer from '@/components/PageContainer';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import ZonePickerPopover from '@/components/today/ZonePickerPopover';
import TodayLoadingSkeleton from '@/components/today/TodayLoadingSkeleton';
import TodayAnswerCard from '@/components/today/TodayAnswerCard';
import TodayActionsAndReasons from '@/components/today/TodayActionsAndReasons';
import TodayDetailsModal from '@/components/today/TodayDetailsModal';
import TodayDownloadCard from '@/components/today/TodayDownloadCard';
import { copyTextToClipboard } from '@/utils/clipboard';

const ImmersiveReader = lazy(() => import('@/components/ImmersiveReader'));
import { useStation } from '@/context/StationContext';
import { useSettings } from '@/hooks/useSettings';
import { useMotionSettings, useCountUpTemp } from '@/utils/motion';
import { construirGuionLectura } from '@/utils/lecturaVoz';
import {
  getCachedTodayPredictions,
  saveCachedTodayPrediction,
  mapHistoryItemToEntry,
  findSavedDawnForecast
} from '@/utils/todayCache';
import { frostPredictionService } from '@/services/frostPredictionService';
import {
  MANTARO_CORRIDOR_ZONES,
  weatherService,
  getFriendlyZoneName
} from '@/services/weatherService';
import { getRiskFromTemp } from '@/constants/riskThresholds';
import { getRecomendacionesPorNivel } from '@/data/recomendaciones';
import { TEXTOS } from '@/i18n/textos.es';
import {
  formatTemp,
  formatDateShort,
  formatDateDDMMYYYY,
  formatTime12h,
  getTodayPeruISO,
  getTimeWindowPeru
} from '@/utils/formatters';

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
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReaderModal, setShowReaderModal] = useState(false);
  const [hasLoadedReader, setHasLoadedReader] = useState(false);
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
            saveCachedTodayPrediction(zoneId, entry);
            saveCachedTodayPrediction('_latest', entry);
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

  const handleCopySummary = async () => {
    if (!activeResult || !activeRisk) return;
    const summaryText = TEXTOS.hoy.resumenWhatsApp({
      zona: friendlyZoneName,
      titular: answerTitle,
      temp: formatTemp(activeResult.predictedTminC, 1),
      acciones: recomendaciones.map((r) => r.texto)
    });

    const ok = await copyTextToClipboard(summaryText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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

  const dividerToken = activeRisk?.borderToken || 'var(--color-border)';

  const openDetailsModal = () => {
    setShowDetailsModal(true);
  };

  const openReaderModal = () => {
    setHasLoadedReader(true);
    setShowReaderModal(true);
  };

  return (
    <PageContainer
      title={TEXTOS.hoy.titulo}
      subtitle={TEXTOS.hoy.subtitulo}
      actions={
        <ZonePickerPopover
          selectedZoneId={selectedZoneId}
          isOpen={showZonePicker}
          onToggle={() => setShowZonePicker((prev) => !prev)}
          onClose={() => setShowZonePicker(false)}
          onSelectZone={handleSelectZone}
        />
      }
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
                      onClick={openReaderModal}
                    >
                      {TEXTOS.acciones.escuchar}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={openDetailsModal}
                  >
                    {TEXTOS.acciones.verDetallesPronostico}
                  </Button>
                </div>
              </section>
            </StaggerBlock>
          )}
        </div>
      ) : isCardLoading ? (
        <TodayLoadingSkeleton />
      ) : activeResult && activeRisk ? (
        <div className="space-y-4 sm:space-y-6">
          <TodayAnswerCard
            isDemo={demoState.active}
            period={period}
            showEarlyEstimate={showEarlyEstimate}
            countdownText={countdown.text}
            onHideEarlyEstimate={() => setShowEarlyEstimate(false)}
            selectedZoneId={selectedZoneId}
            activeEntry={activeEntry}
            activeResult={activeResult}
            activeRisk={activeRisk}
            periodSmallLabel={periodSmallLabel}
            dataOriginPill={dataOriginPill}
            displayedTmin={displayedTmin}
            dividerToken={dividerToken}
            readerEnabled={settings.reader.enabled}
            isDawnActive={isDawnActive}
            onOpenReader={openReaderModal}
          />

          <TodayActionsAndReasons
            recomendaciones={recomendaciones}
            expandedRecId={expandedRecId}
            onToggleRec={(recId) =>
              setExpandedRecId((prev) => (prev === recId ? null : recId))
            }
            showWhy={showWhy}
            onToggleWhy={() => setShowWhy((prev) => !prev)}
            activeInputs={activeInputs}
            onOpenDetails={openDetailsModal}
          />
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

      <TodayDownloadCard />

      <TodayDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        activeResult={activeResult}
        activeRisk={activeRisk}
        activeInputs={activeInputs}
        whatCanHappen={whatCanHappen}
        friendlyZoneName={friendlyZoneName}
        selectedZone={selectedZone}
        cutoffFormatted={cutoffFormatted}
        savedAtRef={savedAtRef}
        copied={copied}
        readerEnabled={settings.reader.enabled}
        onCopySummary={handleCopySummary}
        onOpenReader={openReaderModal}
        onGoToExplorer={() => {
          setShowDetailsModal(false);
          navigate('/explorer');
        }}
      />

      {hasLoadedReader && (
        <Suspense fallback={null}>
          <ImmersiveReader
            isOpen={showReaderModal}
            onClose={() => setShowReaderModal(false)}
            frases={readerPhrases}
          />
        </Suspense>
      )}
    </PageContainer>
  );
}
