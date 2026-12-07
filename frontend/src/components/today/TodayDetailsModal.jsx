import React, { useState } from 'react';
import { Copy, Check, Wrench, Volume2 } from 'lucide-react';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import RazonesPronostico from '@/components/RazonesPronostico';
import AccordionItem from '@/components/Accordion';
import { FROST_RISK_THRESHOLDS, RISK_DEFINITIONS } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';
import {
  NBSP,
  formatElevation,
  formatThresholdTemp,
  formatDateTimeCommaPeru
} from '@/utils/formatters';

const MODAL_RISK_CHIPS = [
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

export default function TodayDetailsModal({
  isOpen,
  onClose,
  activeResult,
  activeRisk,
  activeInputs,
  whatCanHappen,
  friendlyZoneName,
  selectedZone,
  cutoffFormatted,
  savedAtRef,
  copied,
  readerEnabled,
  onCopySummary,
  onOpenReader,
  onGoToExplorer
}) {
  const [expandedGlossaryKey, setExpandedGlossaryKey] = useState(null);

  return (
    <Modal
      isOpen={Boolean(isOpen && activeResult && activeRisk)}
      onClose={onClose}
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
            onClick={onCopySummary}
            className="w-full sm:flex-1 min-h-12"
          >
            {copied ? TEXTOS.acciones.resumenCopiado : TEXTOS.acciones.copiarWhatsApp}
          </Button>

          {readerEnabled && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={Volume2}
              onClick={onOpenReader}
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
            onClick={onGoToExplorer}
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
                {MODAL_RISK_CHIPS.map(({ def, text }) => {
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
                      <AccordionItem
                        isOpen={isExpanded}
                        onToggle={() =>
                          setExpandedGlossaryKey((prev) => (prev === key ? null : key))
                        }
                        triggerClassName="w-full min-h-11 py-2 px-1 flex items-center justify-between gap-2 text-left hover:bg-brand-soft rounded-lg interactive-press cursor-pointer"
                        chevronClassName="w-4 h-4 text-ink-muted shrink-0"
                        trigger={
                          <span className="text-label font-bold text-ink">
                            {entry.titulo}
                          </span>
                        }
                      >
                        <p className="px-1 pb-2 text-label text-ink-muted">
                          {entry.texto}
                        </p>
                      </AccordionItem>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      )}
    </Modal>
  );
}
