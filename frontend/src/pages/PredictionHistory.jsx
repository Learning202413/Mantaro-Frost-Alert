import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import PredictionTable from '../components/PredictionTable';
import Button from '../components/Button';
import FormMessage from '../components/FormMessage';
import StaggerBlock from '../components/StaggerBlock';
import { useStation } from '../context/StationContext';
import { frostPredictionService } from '../services/frostPredictionService';
import { RISK_DEFINITIONS } from '../constants/riskThresholds';
import { TEXTOS } from '../i18n/textos.es';
import {
  formatDateDDMMYYYY,
  formatDateWords,
  isWithinLastDays
} from '../utils/formatters';
import {
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  WifiOff,
  RotateCcw
} from 'lucide-react';

export default function PredictionHistory() {
  const navigate = useNavigate();
  const { isOnline } = useStation();

  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState(null);

  // Estado de eliminación diferida con "Deshacer"
  const [pendingDelete, setPendingDelete] = useState(null);
  const deleteTimerRef = useRef(null);

  const commitPendingDelete = useCallback(async (pending) => {
    if (!pending) return;
    try {
      await frostPredictionService.deletePrediction(pending.id);
    } catch {
      // Si falla al confirmar en servidor, restaurar y avisar
      setPredictions((prev) => [pending.item, ...prev]);
      setMessage({ type: 'error', text: TEXTOS.historial.errorEliminar });
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    setMessage(null);
    try {
      const data = await frostPredictionService.getPredictionHistory();
      const realOnly = (data || []).filter((p) => {
        if (p?.isDemo) return false;
        const notes = String(p?.notes || p?.Notes || '').toLowerCase();
        return !notes.includes('demostración');
      });
      setPredictions(realOnly);
    } catch {
      setFetchError(TEXTOS.historial.errorCargar);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    return () => {
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
    };
  }, [fetchHistory]);

  const handleDeleteWithUndo = (id) => {
    if (deleteTimerRef.current && pendingDelete) {
      clearTimeout(deleteTimerRef.current);
      commitPendingDelete(pendingDelete);
    }

    const index = predictions.findIndex((p) => (p.id || p.Id) === id);
    if (index === -1) return;
    const item = predictions[index];

    setPredictions((prev) => prev.filter((p) => (p.id || p.Id) !== id));

    const nextPending = { id, item, index };
    setPendingDelete(nextPending);

    deleteTimerRef.current = setTimeout(() => {
      setPendingDelete(null);
      deleteTimerRef.current = null;
      commitPendingDelete(nextPending);
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!pendingDelete) return;
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    const { item, index } = pendingDelete;
    setPredictions((prev) => {
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, item);
      return copy;
    });
    setPendingDelete(null);
  };

  const filteredPredictions = useMemo(() => {
    return predictions.filter((p) => {
      const level = (p.alertLevel || p.AlertLevel || '').toUpperCase();
      if (filterLevel !== 'ALL' && level !== filterLevel) {
        return false;
      }
      if (searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        const cutoff = formatDateDDMMYYYY(p.cutoffDate || p.CutoffDate || '').toLowerCase();
        const target = formatDateDDMMYYYY(p.targetDate || p.TargetDate || '').toLowerCase();
        const wordsTarget = formatDateWords(p.targetDate || p.TargetDate || p.cutoffDate || p.CutoffDate || '').toLowerCase();
        const notes = (p.notes || p.Notes || '').toLowerCase();
        return (
          cutoff.includes(term) ||
          target.includes(term) ||
          wordsTarget.includes(term) ||
          notes.includes(term)
        );
      }
      return true;
    });
  }, [predictions, filterLevel, searchTerm]);

  // Resumen simple últimos 30 días
  const summary30Days = useMemo(() => {
    const recent = predictions.filter((p) =>
      isWithinLastDays(p.targetDate || p.TargetDate || p.cutoffDate || p.CutoffDate || p.createdAt || p.CreatedAt, 30)
    );
    const red = recent.filter((p) => (p.alertLevel || p.AlertLevel || '').toUpperCase() === 'RED').length;
    const yellow = recent.filter((p) => (p.alertLevel || p.AlertLevel || '').toUpperCase() === 'YELLOW').length;
    const green = recent.filter((p) => (p.alertLevel || p.AlertLevel || '').toUpperCase() === 'GREEN').length;
    return { red, yellow, green };
  }, [predictions]);

  return (
    <PageContainer
      title={TEXTOS.historial.titulo}
      subtitle={TEXTOS.historial.subtitulo}
      actions={
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          loading={loading}
          onClick={fetchHistory}
        >
          {TEXTOS.acciones.actualizar}
        </Button>
      }
    >
      {!isOnline && (
        <div className="p-3 rounded-xl border border-line bg-brand-soft flex items-center gap-2 text-label text-ink">
          <WifiOff className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
          <span>{TEXTOS.historial.sinConexion}</span>
        </div>
      )}

      {/* Resumen superior en lenguaje simple */}
      {loading ? (
        <div className="rounded-xl border border-line bg-surface p-4 space-y-3 skeleton-pulse" aria-label="Cargando resumen">
          <div className="h-5 w-64 bg-brand-soft rounded-lg" />
          <div className="h-8 w-48 bg-brand-soft rounded-lg" />
        </div>
      ) : (
        <StaggerBlock index={0}>
          <section className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <p className="text-body font-bold text-ink">
              {TEXTOS.historial.resumen30Dias(
                summary30Days.red,
                summary30Days.yellow,
                summary30Days.green
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-label">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border font-bold ${RISK_DEFINITIONS.SEVERE.badgeClass}`}>
                <RISK_DEFINITIONS.SEVERE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{summary30Days.red} {RISK_DEFINITIONS.SEVERE.label}</span>
              </span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border font-bold ${RISK_DEFINITIONS.PREVENTIVE.badgeClass}`}>
                <RISK_DEFINITIONS.PREVENTIVE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{summary30Days.yellow} {RISK_DEFINITIONS.PREVENTIVE.label}</span>
              </span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border font-bold ${RISK_DEFINITIONS.SAFE.badgeClass}`}>
                <RISK_DEFINITIONS.SAFE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{summary30Days.green} {RISK_DEFINITIONS.SAFE.label}</span>
              </span>
            </div>
          </section>
        </StaggerBlock>
      )}

      {/* Aviso de eliminación con "Deshacer" */}
      {pendingDelete && (
        <div
          role="status"
          className="rounded-xl border border-brand-ink bg-brand-soft p-3 flex flex-wrap items-center justify-between gap-2"
        >
          <span className="text-label font-bold text-ink">
            {TEXTOS.historial.alertaEliminadaUndo}
          </span>
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={RotateCcw}
            onClick={handleUndoDelete}
          >
            {TEXTOS.acciones.deshacer}
          </Button>
        </div>
      )}

      {message && (
        <FormMessage
          type={message.type}
          message={message.text}
          onClose={() => setMessage(null)}
        />
      )}

      {fetchError && (
        <div className="rounded-xl border border-line bg-surface p-6 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-brand-ink mx-auto" aria-hidden="true" />
          <p className="text-card font-bold text-ink">{fetchError}</p>
          <Button type="button" variant="primary" size="md" icon={RefreshCw} onClick={fetchHistory}>
            {TEXTOS.acciones.reintentar}
          </Button>
        </div>
      )}

      {/* Búsqueda amigable y filtros de riesgo (44 px) */}
      <StaggerBlock index={1}>
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface border border-line p-4 rounded-xl">
        <div className="relative w-full lg:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="text"
            aria-label={TEXTOS.historial.buscarPlaceholder}
            placeholder={TEXTOS.historial.buscarPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-11 bg-bg border border-line-strong rounded-lg pl-8 pr-3 py-2 text-body text-ink placeholder:text-ink-muted focus:border-brand-ink focus:bg-surface"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-label text-ink-muted flex items-center gap-1">
            <Filter className="w-4 h-4 text-brand-ink" aria-hidden="true" /> {TEXTOS.historial.filtroLabel}
          </span>
          {['ALL', 'RED', 'YELLOW', 'GREEN'].map((lvl) => {
            const labels = {
              ALL: TEXTOS.historial.filtroTodos,
              RED: RISK_DEFINITIONS.SEVERE.label,
              YELLOW: RISK_DEFINITIONS.PREVENTIVE.label,
              GREEN: RISK_DEFINITIONS.SAFE.label
            };
            const isActive = filterLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilterLevel(lvl)}
                className={`min-h-11 px-3 py-2 rounded-lg text-label interactive-press cursor-pointer ${
                  isActive
                    ? 'bg-brand text-on-brand font-bold border border-brand'
                    : 'bg-bg border border-line-strong text-ink hover:bg-brand-soft font-normal'
                }`}
              >
                {labels[lvl]}
              </button>
            );
          })}
          </div>
        </div>
      </StaggerBlock>

      {/* Lista de tarjetas (cargando, vacío hacia Hoy, o registros) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Cargando historial">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="rounded-xl border border-line bg-surface p-4 space-y-3 skeleton-pulse">
              <div className="h-5 w-32 bg-brand-soft rounded-lg" />
              <div className="h-6 w-40 bg-brand-soft rounded-lg" />
              <div className="h-11 w-full bg-brand-soft rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <PredictionTable
          predictions={filteredPredictions}
          totalCount={predictions.length}
          onDelete={handleDeleteWithUndo}
          onGoToToday={() => navigate('/predict')}
        />
      )}
    </PageContainer>
  );
}
