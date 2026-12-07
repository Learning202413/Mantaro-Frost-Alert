import React from 'react';
import { Award } from 'lucide-react';
import { PRESET_SCENARIOS } from '@/utils/sampleData';
import { getRiskFromTemp } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';

export default function DemoScenariosSection({ onRunPreset }) {
  return (
    <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.modoTecnico.ejemplosTitulo}
          </h2>
        </div>
        <span className="text-label text-ink-muted">
          {TEXTOS.modoTecnico.ejemplosNota}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PRESET_SCENARIOS.map((preset) => {
          const presetRisk = getRiskFromTemp(
            preset.level === 'RED' ? 0 : preset.level === 'YELLOW' ? 1.5 : 4.0
          );
          const PresetIcon = presetRisk.icon;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onRunPreset(preset)}
              className={`min-h-11 p-4 text-left rounded-xl border transition-colors cursor-pointer space-y-2 ${preset.badgeClass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-label font-bold flex items-center gap-2">
                  <PresetIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{preset.shortTitle}</span>
                </span>
                <span className="text-label font-bold bg-surface text-ink px-2 py-1 rounded-lg border border-line shrink-0">
                  Simular en Hoy
                </span>
              </div>
              <p className="text-label text-ink">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
