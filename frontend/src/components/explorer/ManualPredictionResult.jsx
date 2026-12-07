import React from 'react';
import StatusBadge from '@/components/StatusBadge';
import StatTile from '@/components/StatTile';
import { getRiskFromTemp } from '@/constants/riskThresholds';
import { formatTemp, formatDateDDMMYYYY } from '@/utils/formatters';

export default function ManualPredictionResult({ predictResult }) {
  if (!predictResult) return null;

  return (
    <div className="p-4 rounded-xl bg-bg border border-brand-ink space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-label font-bold text-ink">
          Resultado del modelo dual (fecha diana: {formatDateDDMMYYYY(predictResult.targetDate)})
        </span>
        <StatusBadge level={predictResult.alertLevel} size="sm" />
      </div>
      <div className={`text-temp font-bold ${getRiskFromTemp(predictResult.predictedTminC).textClass}`}>
        {formatTemp(predictResult.predictedTminC, 2)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-label">
        <StatTile
          label="Base Ridge"
          value={formatTemp(predictResult.baseRidgeC, 2)}
          tone="surface"
          padding="normal"
        />
        <StatTile
          label="Residual RF"
          value={
            predictResult.residualRfC >= 0
              ? `+${formatTemp(predictResult.residualRfC, 2)}`
              : formatTemp(predictResult.residualRfC, 2)
          }
          tone="surface"
          padding="normal"
          valueClassName="text-brand-ink"
        />
      </div>
    </div>
  );
}
