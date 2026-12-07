import React, { useState } from 'react';
import PageContainer from '../components/PageContainer';
import QueSignifica from '../components/QueSignifica';
import StaggerBlock from '../components/StaggerBlock';
import {
  FROST_RISK_THRESHOLDS,
  RISK_DEFINITIONS
} from '../constants/riskThresholds';
import { getRecomendacionesPorNivel } from '../data/recomendaciones';
import { TEXTOS } from '../i18n/textos.es';
import { NBSP, formatThresholdTemp } from '../utils/formatters';
import {
  Clock,
  ThermometerSnowflake,
  ShieldCheck,
  ChevronDown,
  Gauge,
  MapPin
} from 'lucide-react';

export default function ModelTransparency() {
  const [showTechDetails, setShowTechDetails] = useState(false);
  const stepIcons = [Clock, ThermometerSnowflake, ShieldCheck];

  return (
    <PageContainer
      title={TEXTOS.comoFunciona.titulo}
      subtitle={TEXTOS.comoFunciona.subtitulo}
    >
      {/* 1. Explicación simple en 3 pasos ilustrados con iconos */}
      <StaggerBlock index={0}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
        <div className="space-y-1 pb-3 border-b border-line">
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.comoFunciona.pasosTitulo}
          </h2>
          <p className="text-label text-ink-muted">
            {TEXTOS.comoFunciona.pasosSubtitulo}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEXTOS.comoFunciona.pasos.map((paso, idx) => {
            const StepIcon = stepIcons[idx] || Clock;
            const isFinal = idx === 2;
            return (
              <div
                key={paso.etiqueta}
                className={`p-4 rounded-xl border space-y-2 ${
                  isFinal ? 'border-brand-ink bg-brand-soft' : 'border-line bg-bg'
                }`}
              >
                <div className="flex items-center gap-2 text-label font-bold text-brand-ink">
                  <div className="p-2 rounded-lg bg-surface border border-line text-brand-ink shrink-0">
                    <StepIcon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span>{paso.etiqueta}</span>
                </div>
                <h3 className="text-card font-bold text-ink">
                  {paso.titulo}
                </h3>
                <p className={`text-label ${isFinal ? 'text-ink' : 'text-ink-muted'}`}>
                  {paso.texto}
                </p>
              </div>
            );
          })}
        </div>
      </section>
      </StaggerBlock>

      {/* 2. Sección "Qué tan confiable es" */}
      <StaggerBlock index={1}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-line">
          <Gauge className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.comoFunciona.confiableTitulo}
          </h2>
        </div>

        <div className="p-4 rounded-xl bg-brand-soft border border-brand-ink space-y-2">
          <p className="text-card font-bold text-brand-ink">
            {TEXTOS.comoFunciona.confiableMargen}
          </p>
          <p className="text-body text-ink">
            {TEXTOS.comoFunciona.confiableLimites}
          </p>
        </div>
      </section>
      </StaggerBlock>

      {/* 3. Qué significa cada color de alerta */}
      <StaggerBlock index={2}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
        <h2 className="text-card font-bold text-ink pb-2 border-b border-line">
          {TEXTOS.comoFunciona.coloresTitulo}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              def: RISK_DEFINITIONS.SEVERE,
              threshold: `≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.SEVERE_MAX_C)}`,
              summary: TEXTOS.comoFunciona.coloresResumen.SEVERE
            },
            {
              def: RISK_DEFINITIONS.PREVENTIVE,
              threshold: `≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`,
              summary: TEXTOS.comoFunciona.coloresResumen.PREVENTIVE
            },
            {
              def: RISK_DEFINITIONS.SAFE,
              threshold: `>${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`,
              summary: TEXTOS.comoFunciona.coloresResumen.SAFE
            }
          ].map(({ def, threshold, summary }) => {
            const IconComp = def.icon;
            const rec = getRecomendacionesPorNivel(def.code)[0];
            return (
              <div key={def.code} className={`p-4 rounded-xl border space-y-3 ${def.badgeClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label font-bold flex items-center gap-2">
                    <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{def.label}</span>
                  </span>
                  <span className="text-label font-bold px-2 py-1 rounded-lg bg-surface text-ink border border-line shrink-0">
                    {threshold}
                  </span>
                </div>
                <p className="text-label">{summary}</p>
                {rec && (
                  <div className="text-label text-ink bg-surface p-3 rounded-lg border border-line space-y-1">
                    <strong>Qué hacer:</strong> {rec.texto}
                    <div className="text-ink-muted">
                      {TEXTOS.hoy.motivoPrefijo} {rec.motivo}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      </StaggerBlock>

      {/* 4. Palabras del campo ("¿Qué significa?") */}
      <StaggerBlock index={3}>
        <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-3">
        <h2 className="text-card font-bold text-ink pb-2 border-b border-line">
          {TEXTOS.comoFunciona.glosarioTitulo}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {['helada', 'humedad', 'cieloDespejado', 'vientoCalmo'].map((key) => (
            <div key={key} className="p-3 rounded-xl bg-bg border border-line space-y-1">
              <div className="text-body font-bold text-ink">
                {TEXTOS.glosario[key].titulo}
              </div>
              <QueSignifica term={key} />
            </div>
          ))}
        </div>
      </section>
      </StaggerBlock>

      {/* 5. Desplegable "Detalles técnicos" (cerrado por defecto) */}
      <StaggerBlock index={4}>
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <button
            type="button"
            aria-expanded={showTechDetails}
            onClick={() => setShowTechDetails((prev) => !prev)}
            className="w-full min-h-11 p-4 sm:p-6 flex items-center justify-between gap-2 text-left hover:bg-brand-soft interactive-press cursor-pointer"
          >
            <span className="text-card font-bold text-ink">
              {TEXTOS.comoFunciona.detallesTecnicosTitulo}
            </span>
            <ChevronDown
              className={`w-5 h-5 text-brand-ink shrink-0 chevron-rotate ${
                showTechDetails ? 'is-open' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div className={`accordion-panel ${showTechDetails ? 'is-open' : ''}`}>
            <div className="accordion-inner">
              <div className="p-4 sm:p-6 pt-0 border-t border-line space-y-4">
            <div className="pt-4 space-y-2">
              <h3 className="text-body font-bold text-ink">
                {TEXTOS.comoFunciona.detallesTecnicosModelo}
              </h3>
              <p className="text-label text-ink-muted">
                {TEXTOS.comoFunciona.detallesTecnicosCalibracion}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-body font-bold text-ink">
                {TEXTOS.comoFunciona.factoresTitulo}
              </h3>

              <div className="lg:hidden space-y-3">
                {TEXTOS.comoFunciona.factores.map((item) => (
                  <div key={item.nombre} className="p-4 rounded-xl border border-line bg-bg space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-body font-bold text-ink">{item.nombre}</span>
                      <span className="text-label font-bold text-brand-ink shrink-0">({item.unidad})</span>
                    </div>
                    <p className="text-label text-ink">{item.porque}</p>
                    <p className="text-label text-ink-muted">{item.efecto}</p>
                  </div>
                ))}
              </div>

              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-label text-left">
                  <thead>
                    <tr className="border-b border-line bg-bg text-ink font-bold">
                      <th className="py-3 px-3">{TEXTOS.comoFunciona.colDato}</th>
                      <th className="py-3 px-3">{TEXTOS.comoFunciona.colUnidad}</th>
                      <th className="py-3 px-3">{TEXTOS.comoFunciona.colPorque}</th>
                      <th className="py-3 px-3">{TEXTOS.comoFunciona.colEfecto}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-ink">
                    {TEXTOS.comoFunciona.factores.map((item) => (
                      <tr key={item.nombre}>
                        <td className="py-3 px-3 font-bold text-ink">{item.nombre}</td>
                        <td className="py-3 px-3 font-bold text-brand-ink">{item.unidad}</td>
                        <td className="py-3 px-3">{item.porque}</td>
                        <td className="py-3 px-3">{item.efecto}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-line">
              <div className="flex items-center gap-2 text-body font-bold text-ink">
                <MapPin className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
                <span>{TEXTOS.comoFunciona.lugaresTitulo}</span>
              </div>
              <p className="text-label text-ink-muted">
                {TEXTOS.comoFunciona.lugaresDesc}
              </p>
              <div className="flex flex-wrap gap-2">
                {['Huancayo', 'Chupaca', 'Concepción', 'Jauja', 'Pilcomayo', 'Sicaya', 'San Jerónimo', 'El Tambo'].map((loc) => (
                  <span
                    key={loc}
                    className="px-3 py-1 rounded-full text-label font-bold bg-brand-soft border border-line text-brand-ink"
                  >
                    {loc}
                  </span>
                ))}
              </div>
            </div>
          </div>
            </div>
          </div>
        </section>
      </StaggerBlock>
    </PageContainer>
  );
}
