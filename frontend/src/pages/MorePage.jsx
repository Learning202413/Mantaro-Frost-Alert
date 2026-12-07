import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import Button from '../components/Button';
import StaggerBlock from '../components/StaggerBlock';
import { HelpCircle, Wrench, Settings, Download, Info, MapPin, Clock, Radio } from 'lucide-react';
import { FROST_RISK_THRESHOLDS, RISK_DEFINITIONS } from '../constants/riskThresholds';
import { TEXTOS } from '../i18n/textos.es';
import { NBSP, formatThresholdTemp } from '../utils/formatters';
import { usePwa } from '@/hooks/usePwa';

export default function MorePage() {
  const navigate = useNavigate();
  const { isInstalledApp } = usePwa();

  const riskCards = [
    {
      def: RISK_DEFINITIONS.SEVERE,
      thresholdText: `≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.SEVERE_MAX_C)}`
    },
    {
      def: RISK_DEFINITIONS.PREVENTIVE,
      thresholdText: `≤${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`
    },
    {
      def: RISK_DEFINITIONS.SAFE,
      thresholdText: `>${NBSP}${formatThresholdTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`
    }
  ];

  return (
    <PageContainer
      title={TEXTOS.mas.titulo}
      subtitle={TEXTOS.mas.subtitulo}
    >
      {/* Accesos a secciones secundarias */}
      <StaggerBlock index={0}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                <HelpCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-card font-bold text-ink">
                {TEXTOS.nav.comoFunciona}
              </h2>
            </div>
            <p className="text-label text-ink-muted">
              {TEXTOS.mas.cardComoFuncionaDesc}
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            icon={HelpCircle}
            onClick={() => navigate('/model')}
            className="w-full"
          >
            {TEXTOS.acciones.verExplicacion}
          </Button>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                <Wrench className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-card font-bold text-ink">
                {TEXTOS.nav.modoTecnico}
              </h2>
            </div>
            <p className="text-label text-ink-muted">
              {TEXTOS.mas.cardModoTecnicoDesc}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            icon={Wrench}
            onClick={() => navigate('/explorer')}
            className="w-full"
          >
            {TEXTOS.acciones.abrirModoTecnico}
          </Button>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-4 sm:col-span-2 lg:col-span-1">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                <Settings className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-card font-bold text-ink">
                {TEXTOS.nav.ajustes}
              </h2>
            </div>
            <p className="text-label text-ink-muted">
              Personaliza tema oscuro, mano dominante, lector en voz alta y animaciones.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            icon={Settings}
            onClick={() => navigate('/ajustes')}
            className="w-full"
          >
            Abrir ajustes
          </Button>
        </div>

        {!isInstalledApp && (
          <div className="rounded-xl border border-line bg-surface p-4 flex flex-col justify-between gap-4 sm:col-span-2 lg:col-span-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                  <Download className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-card font-bold text-ink">
                  Descargar la app
                </h2>
              </div>
              <p className="text-label text-ink-muted">
                Instala QASA WILLAY en tu celular Android para abrirla directo desde la pantalla de inicio.
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={Download}
              onClick={() => navigate('/descargar')}
              className="w-full sm:w-auto sm:self-start"
            >
              Descargar la app
            </Button>
          </div>
        )}
      </div>
      </StaggerBlock>

      {/* Información del proyecto */}
      <StaggerBlock index={1}>
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-line">
          <Info className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.mas.infoProyectoTitulo}
          </h2>
        </div>

        <p className="text-body text-ink">
          {TEXTOS.mas.infoProyectoDesc}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-bg border border-line space-y-1">
            <div className="flex items-center gap-2 text-label font-bold text-ink">
              <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <span>{TEXTOS.mas.zonasCubiertasTitulo}</span>
            </div>
            <p className="text-label text-ink-muted">
              {TEXTOS.mas.zonasCubiertasDesc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-bg border border-line space-y-1">
            <div className="flex items-center gap-2 text-label font-bold text-ink">
              <Clock className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <span>{TEXTOS.mas.horaClaveTitulo}</span>
            </div>
            <p className="text-label text-ink-muted">
              {TEXTOS.mas.horaClaveDesc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-bg border border-line space-y-1 sm:col-span-2">
            <div className="flex items-center gap-2 text-label font-bold text-ink">
              <Radio className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <span>{TEXTOS.mas.referenciaTitulo}</span>
            </div>
            <p className="text-label text-ink-muted">
              {TEXTOS.mas.referenciaDesc}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-label font-bold text-ink">
            {TEXTOS.mas.nivelesTitulo}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {riskCards.map(({ def, thresholdText }) => {
              const IconComp = def.icon;
              return (
                <div
                  key={def.code}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${def.badgeClass}`}
                >
                  <div className="flex items-center gap-2 font-bold text-label">
                    <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{def.label}</span>
                  </div>
                  <span className="text-label font-bold shrink-0">{thresholdText}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </StaggerBlock>
    </PageContainer>
  );
}
