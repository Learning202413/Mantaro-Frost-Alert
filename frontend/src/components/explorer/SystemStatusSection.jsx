import React from 'react';
import {
  Database,
  Radio,
  Cpu,
  MapPin,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import KpiCard from '@/components/KpiCard';
import Button from '@/components/Button';
import { TEXTOS } from '@/i18n/textos.es';

export default function SystemStatusSection({
  systemLoading,
  systemError,
  healthInfo,
  modelInfo,
  latency,
  onRetry
}) {
  const dbConnected = Boolean(healthInfo?.database?.connected);
  const vpsConnected = Boolean(
    healthInfo?.vpsMlService?.connected ||
      healthInfo?.status === 'online' ||
      healthInfo?.status === 'ok'
  );

  return (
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
            <AlertTriangle className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
            <span>{systemError}</span>
          </div>
          <Button type="button" variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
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
    </section>
  );
}
