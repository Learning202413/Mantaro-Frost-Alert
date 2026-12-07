import React from 'react';
import {
  Droplets,
  Shield,
  Eye,
  Sprout,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import RazonesPronostico from '@/components/RazonesPronostico';
import AccordionItem, { AccordionPanel } from '@/components/Accordion';
import { TEXTOS } from '@/i18n/textos.es';

const ICON_MAP = {
  droplets: Droplets,
  shield: Shield,
  eye: Eye,
  sprout: Sprout,
  check: CheckCircle2
};

export default function TodayActionsAndReasons({
  recomendaciones,
  expandedRecId,
  onToggleRec,
  showWhy,
  onToggleWhy,
  activeInputs,
  onOpenDetails
}) {
  return (
    <>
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
                      <AccordionItem
                        isOpen={isOpen}
                        onToggle={() => onToggleRec(rec.id)}
                        triggerClassName="w-full min-h-11 py-3 px-2 flex items-center justify-between gap-3 text-left hover:bg-brand-soft rounded-lg interactive-press cursor-pointer"
                        chevronClassName="w-4 h-4 text-ink-muted shrink-0"
                        trigger={
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                              <ActionIcon className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <span className="text-body font-normal text-ink">
                              {rec.texto}
                            </span>
                          </div>
                        }
                      >
                        <div className="px-2 pb-3 text-label text-ink-muted">
                          <strong className="text-ink">{TEXTOS.hoy.motivoPrefijo}</strong> {rec.motivo}
                        </div>
                      </AccordionItem>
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
                onClick={onToggleWhy}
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
              <AccordionPanel isOpen={showWhy} className="lg:hidden">
                <RazonesPronostico inputs={activeInputs} />
              </AccordionPanel>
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
          onClick={onOpenDetails}
          className="w-full"
        >
          {TEXTOS.acciones.verDetallesPronostico}
        </Button>
      </StaggerBlock>
    </>
  );
}
