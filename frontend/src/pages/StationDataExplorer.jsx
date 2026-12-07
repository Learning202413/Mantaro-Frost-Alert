import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import PageContainer from '@/components/PageContainer';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import SystemStatusSection from '@/components/explorer/SystemStatusSection';
import DemoScenariosSection from '@/components/explorer/DemoScenariosSection';
import ManualSimulatorSection from '@/components/explorer/ManualSimulatorSection';
import IgpHistoricalSection from '@/components/explorer/IgpHistoricalSection';
import TechnicalHistorySection from '@/components/explorer/TechnicalHistorySection';
import { useStation } from '@/context/StationContext';
import { frostPredictionService } from '@/services/frostPredictionService';
import { IGP_STATION_EXPLORER_ROWS } from '@/utils/sampleData';
import { analyzeDewPointRisk } from '@/utils/meteorology';
import { exportTechHistoryCsv } from '@/utils/csvExport';
import { TEXTOS } from '@/i18n/textos.es';
import { formatDateDDMMYYYY, getTodayPeruISO } from '@/utils/formatters';
import { fetchWithTimeout } from '@/utils/network';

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

  const [systemLoading, setSystemLoading] = useState(true);
  const [systemError, setSystemError] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [latency, setLatency] = useState({ vps: null, openMeteo: null });

  const [formData, setFormData] = useState(createInitialManualForm);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictMessage, setPredictMessage] = useState(null);
  const [predictResult, setPredictResult] = useState(null);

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

  const handleExportCsv = () => exportTechHistoryCsv(techHistory);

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
      const testRes = await fetchWithTimeout(
        'https://api.open-meteo.com/v1/forecast?latitude=-12.04&longitude=-75.32&current_weather=true',
        {},
        3500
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

  const dewPointAnalysis = useMemo(
    () => analyzeDewPointRisk(formData.airTemp18, formData.relativeHumidity18),
    [formData.airTemp18, formData.relativeHumidity18]
  );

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
    setPredictMessage({ type: 'info', text: 'Formulario restablecido con la fecha actual de Perú.' });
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
      setPredictMessage({ type: 'success', text: `Pronóstico calculado y registrado con ID #${res.id || 'N/A'}.` });
    } catch (err) {
      setPredictMessage({ type: 'error', text: err.message || 'No pudimos calcular el pronóstico.' });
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
    setPredictMessage({ type: 'info', text: `Registro del ${formatDateDDMMYYYY(isoDate)} cargado en el formulario manual.` });
  };

  const filteredRows = IGP_STATION_EXPLORER_ROWS.filter((r) => {
    if (selectedFilter === 'FROST') return r.scenario.includes('Severa');
    if (selectedFilter === 'YELLOW') return r.scenario.includes('Amarilla');
    if (selectedFilter === 'WARM') return r.scenario.includes('Sin Helada');
    return true;
  });

  return (
    <PageContainer
      title={TEXTOS.modoTecnico.titulo}
      subtitle={TEXTOS.modoTecnico.subtitulo}
      actions={
        <Button type="button" variant="secondary" size="sm" icon={RefreshCw} loading={systemLoading} onClick={checkSystemStatus}>
          {TEXTOS.acciones.actualizar}
        </Button>
      }
    >
      <StaggerBlock index={0}>
        <SystemStatusSection
          systemLoading={systemLoading}
          systemError={systemError}
          healthInfo={healthInfo}
          modelInfo={modelInfo}
          latency={latency}
          onRetry={checkSystemStatus}
        />
      </StaggerBlock>

      <StaggerBlock index={1}>
        <DemoScenariosSection onRunPreset={handleRunDemoPreset} />
      </StaggerBlock>

      <StaggerBlock index={2}>
        <ManualSimulatorSection
          formData={formData}
          dewPointAnalysis={dewPointAnalysis}
          predictLoading={predictLoading}
          predictMessage={predictMessage}
          predictResult={predictResult}
          onClearMessage={() => setPredictMessage(null)}
          onInputChange={handleInputChange}
          onSubmit={handleAdvancedSubmit}
          onReset={handleResetManualForm}
        />
      </StaggerBlock>

      <StaggerBlock index={3}>
        <IgpHistoricalSection
          filteredRows={filteredRows}
          selectedFilter={selectedFilter}
          onFilterChange={setSelectedFilter}
          onLoadRow={handleLoadRowIntoAdvancedForm}
        />
      </StaggerBlock>

      <StaggerBlock index={4}>
        <TechnicalHistorySection
          techHistory={techHistory}
          techHistoryLoading={techHistoryLoading}
          techHistoryError={techHistoryError}
          onExportCsv={handleExportCsv}
          onRefresh={loadTechHistory}
        />
      </StaggerBlock>
    </PageContainer>
  );
}
