import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, X } from 'lucide-react';
import Button from '@/components/Button';
import { usePwa } from '@/hooks/usePwa';

const DISMISS_STORAGE_KEY = 'qasa_download_card_dismissed_until';
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

function isCardCurrentlyDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    const until = Number(raw);
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

export default function TodayDownloadCard() {
  const navigate = useNavigate();
  const { isInstalledApp } = usePwa();
  const [dismissed, setDismissed] = useState(() => isCardCurrentlyDismissed());

  if (isInstalledApp || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + FOURTEEN_DAYS_MS));
    } catch {
      // Ignorar errores de almacenamiento
    }
    setDismissed(true);
  };

  return (
    <section
      aria-label="Descargar aplicación"
      className="rounded-xl border border-line bg-surface p-4 sm:p-6 flex items-start justify-between gap-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-1 min-w-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
            <Download className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-body font-bold text-ink">
              Recibe el aviso cada tarde: descarga Qasa
            </p>
            <p className="text-label text-ink-muted">
              Instala la app en tu celular para abrir el pronóstico con un toque.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="md"
          icon={Download}
          onClick={() => navigate('/descargar')}
          className="self-start sm:self-center shrink-0"
        >
          Descargar la app
        </Button>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Cerrar aviso de descarga"
        className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </section>
  );
}
