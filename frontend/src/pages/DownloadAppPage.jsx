import React, { useState, useEffect, useCallback } from 'react';
import {
  Download,
  Smartphone,
  Monitor,
  Copy,
  Check,
  RefreshCw,
  WifiOff,
  ShieldCheck
} from 'lucide-react';
import PageContainer from '@/components/PageContainer';
import Button from '@/components/Button';
import Banner from '@/components/Banner';
import AccordionItem from '@/components/Accordion';
import StatTile from '@/components/StatTile';
import StaggerBlock from '@/components/StaggerBlock';
import { usePwa } from '@/hooks/usePwa';
import { useStation } from '@/context/StationContext';
import { copyTextToClipboard } from '@/utils/clipboard';
import { formatDateDDMMYYYY, HORA_6_PM } from '@/utils/formatters';

function detectDeviceType() {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const isIos =
    /(iPhone|iPad|iPod)/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

function formatSizeMb(sizeBytes) {
  const bytes = Number(sizeBytes);
  if (!Number.isFinite(bytes) || bytes <= 0) return '--';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function fetchApkMetadata() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { data: null, error: true };
  }
  try {
    const response = await fetch('/descargas/version.json', { cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return { data: null, error: true };
    }
    const data = await response.json();
    if (!data || typeof data.version !== 'string' || typeof data.file !== 'string') {
      return { data: null, error: true };
    }
    return { data, error: false };
  } catch {
    return { data: null, error: true };
  }
}

export default function DownloadAppPage() {
  const { isOnline } = useStation();
  const { isInstalledApp, canInstallPrompt, promptInstall } = usePwa();

  const [versionInfo, setVersionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [showTechnicalData, setShowTechnicalData] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const deviceType = detectDeviceType();
  const pageShareUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/descargar`
      : 'https://mantaro-frost-alert.pages.dev/descargar';

  useEffect(() => {
    let cancelled = false;
    fetchApkMetadata().then((res) => {
      if (cancelled) return;
      setVersionInfo(res.data);
      setFetchError(res.error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadVersionInfo = useCallback(async () => {
    setLoading(true);
    setFetchError(false);
    const res = await fetchApkMetadata();
    setVersionInfo(res.data);
    setFetchError(res.error);
    setLoading(false);
  }, []);

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(pageShareUrl);
    if (ok) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const isApkAvailable = Boolean(versionInfo && !fetchError && isOnline);
  const apkFileName = versionInfo?.file || 'Qasa.apk';
  const apkDownloadHref = apkFileName.startsWith('/') ? apkFileName : `/descargas/${apkFileName}`;
  const formattedSize = versionInfo ? formatSizeMb(versionInfo.sizeBytes) : '--';

  const installSteps = [
    'Toca "Descargar".',
    'Si Android lo pide, permite instalar desde este navegador.',
    'Abre el archivo descargado y toca "Instalar".',
    `Abre Qasa y activa los avisos de las ${HORA_6_PM}`
  ];

  return (
    <PageContainer
      title="Descarga Qasa"
      subtitle="Recibe el aviso de heladas cada tarde en tu celular"
    >
      {/* Tarjeta principal de descarga o estado cargando/sin conexión */}
      <StaggerBlock index={0}>
        {loading ? (
          <section
            aria-label="Cargando información de descarga"
            className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4 min-h-[180px]"
          >
            <div className="h-6 w-56 rounded-lg bg-bg skeleton-pulse" />
            <div className="h-12 w-full sm:w-72 rounded-lg bg-bg skeleton-pulse" />
            <div className="h-4 w-40 rounded bg-bg skeleton-pulse" />
          </section>
        ) : (
          <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-5">
            {!isOnline && (
              <Banner
                variant="warning"
                icon={WifiOff}
                message="Sin conexión a internet. Conéctate para verificar la descarga disponible."
                actionLabel="Reintentar"
                actionIcon={RefreshCw}
                onAction={loadVersionInfo}
              />
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  icon={Download}
                  href={isApkAvailable ? apkDownloadHref : undefined}
                  download={isApkAvailable ? true : undefined}
                  disabled={!isApkAvailable}
                  className="min-h-12 w-full sm:w-auto"
                >
                  Descargar Qasa para Android
                </Button>

                {!isApkAvailable && isOnline && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    icon={RefreshCw}
                    onClick={loadVersionInfo}
                  >
                    Reintentar
                  </Button>
                )}
              </div>

              {isApkAvailable ? (
                <p className="text-label text-ink-muted">
                  Versión {versionInfo.version} · {formattedSize}
                </p>
              ) : (
                <p className="text-label text-ink-muted">
                  La descarga no está disponible ahora. Intenta más tarde.
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-label text-ink-muted">
                {isInstalledApp
                  ? 'Qasa ya está instalada en este dispositivo.'
                  : canInstallPrompt
                  ? 'También puedes instalarla directo desde tu navegador.'
                  : 'En Chrome toca ⋮ y luego Instalar app'}
              </p>

              {canInstallPrompt && !isInstalledApp && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  icon={Smartphone}
                  onClick={promptInstall}
                  className="self-start sm:self-center shrink-0"
                >
                  Instalar sin descargar
                </Button>
              )}
            </div>
          </section>
        )}
      </StaggerBlock>

      {/* Nota de confianza obligatoria */}
      <StaggerBlock index={1}>
        <Banner
          variant="info"
          icon={ShieldCheck}
          message="Es normal que Android muestre una advertencia porque Qasa no viene de la tienda de aplicaciones. Descárgala solo desde esta página."
        />
      </StaggerBlock>

      {/* Guía por dispositivo (computadora / iPhone) */}
      {(deviceType === 'desktop' || deviceType === 'ios') && (
        <StaggerBlock index={2}>
          <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
            {deviceType === 'desktop' ? (
              <>
                <div className="flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
                  <h2 className="text-card font-bold text-ink">
                    Abre esta página en tu celular Android
                  </h2>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-bg border border-line text-label text-ink break-all">
                    {pageShareUrl}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    icon={linkCopied ? Check : Copy}
                    onClick={handleCopyLink}
                    className="shrink-0"
                  >
                    {linkCopied ? 'Enlace copiado' : 'Copiar enlace'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-3">
                <Smartphone className="w-5 h-5 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
                <p className="text-body text-ink">
                  En iPhone, abre esta página en Safari y usa Compartir &gt; Agregar a inicio
                </p>
              </div>
            )}
          </section>
        </StaggerBlock>
      )}

      {/* Cómo instalarla */}
      <StaggerBlock index={3}>
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
          <h2 className="text-card font-bold text-ink">
            Cómo instalarla
          </h2>
          <ol className="space-y-3">
            {installSteps.map((stepText, idx) => (
              <li
                key={stepText}
                className="flex items-start gap-3 p-3 rounded-lg bg-bg border border-line"
              >
                <span className="w-7 h-7 rounded-full bg-brand text-on-brand text-label font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-body text-ink pt-0.5">{stepText}</span>
              </li>
            ))}
          </ol>
        </section>
      </StaggerBlock>

      {/* Desplegable de datos técnicos */}
      <StaggerBlock index={4}>
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-6">
          <AccordionItem
            isOpen={showTechnicalData}
            onToggle={() => setShowTechnicalData((prev) => !prev)}
            trigger={<span className="text-card font-bold text-ink">Datos técnicos</span>}
            triggerClassName="w-full min-h-11 flex items-center justify-between gap-2 text-left rounded-lg px-2 py-1 hover:bg-brand-soft interactive-press cursor-pointer"
          >
            <div className="pt-3 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatTile
                  label="Versión"
                  value={versionInfo?.version || '--'}
                />
                <StatTile
                  label="Fecha"
                  value={versionInfo?.date ? formatDateDDMMYYYY(versionInfo.date) : '--'}
                />
                <StatTile
                  label="Tamaño"
                  value={formattedSize}
                />
              </div>
              <div className="p-3 rounded-lg bg-bg border border-line space-y-1">
                <div className="text-label text-ink-muted">Huella SHA-256</div>
                <div className="text-label font-bold text-ink break-all">
                  {versionInfo?.sha256 || 'No disponible aún'}
                </div>
              </div>
            </div>
          </AccordionItem>
        </section>
      </StaggerBlock>
    </PageContainer>
  );
}
