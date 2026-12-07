import { CheckCircle2, AlertTriangle, Snowflake, Radio } from 'lucide-react';
import {
  NBSP,
  HORA_2_AM,
  HORA_7_PM,
  HORA_10_PM,
  formatearUmbralTemp
} from '../utils/formato';

/**
 * Constante central única para los umbrales de riesgo de helada en el Valle del Mantaro.
 * Regla UX #10: no duplicar ni modificar estos umbrales en otros archivos.
 */
export const FROST_RISK_THRESHOLDS = {
  SEVERE_MAX_C: 1.0,
  PREVENTIVE_MAX_C: 2.0
};

export const RISK_DEFINITIONS = {
  SEVERE: {
    code: 'SEVERE',
    apiLevel: 'RED',
    label: 'Helada probable',
    badgeLabel: `Helada probable (≤${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.SEVERE_MAX_C)})`,
    icon: Snowflake,
    badgeClass: 'bg-risk-danger-bg text-risk-danger-text border-risk-danger-solid',
    borderToken: 'var(--risk-danger-solid)',
    textClass: 'text-risk-danger-text',
    kpiColor: 'risk-danger',
    markerClass: 'bg-risk-danger-solid text-surface border-2 border-surface rounded-lg rotate-45',
    innerRotate: '-rotate-45',
    description: 'Frío muy fuerte por cielo despejado durante la noche.',
    mitigationAction:
      `Encender el riego por aspersión a las ${HORA_2_AM} y tapar los cultivos sensibles con mantas térmicas antes de las ${HORA_7_PM}.`
  },
  PREVENTIVE: {
    code: 'PREVENTIVE',
    apiLevel: 'YELLOW',
    label: 'Precaución',
    badgeLabel: `Precaución (≤${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)})`,
    icon: AlertTriangle,
    badgeClass: 'bg-risk-warn-bg text-risk-warn-text border-risk-warn-solid',
    borderToken: 'var(--risk-warn-solid)',
    textClass: 'text-risk-warn-text',
    kpiColor: 'risk-warn',
    markerClass: 'bg-risk-warn-solid text-on-warn border-2 border-on-warn rounded-lg',
    innerRotate: '',
    description: 'Enfriamiento rápido al atardecer en las partes bajas del valle.',
    mitigationAction:
      `Mantener la tierra húmeda, revisar las compuertas de riego y vigilar las chacras bajas a las ${HORA_10_PM}.`
  },
  SAFE: {
    code: 'SAFE',
    apiLevel: 'GREEN',
    label: 'Sin riesgo',
    badgeLabel: `Sin riesgo (>${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)})`,
    icon: CheckCircle2,
    badgeClass: 'bg-risk-ok-bg text-risk-ok-text border-risk-ok-solid',
    borderToken: 'var(--risk-ok-solid)',
    textClass: 'text-risk-ok-text',
    kpiColor: 'risk-ok',
    markerClass: 'bg-risk-ok-solid text-surface border-2 border-surface rounded-full',
    innerRotate: '',
    description: 'Temperatura segura por encima del nivel de helada.',
    mitigationAction:
      'Noche tranquila para los cultivos. Continuar con el cuidado habitual.'
  },
  UNKNOWN: {
    code: 'UNKNOWN',
    apiLevel: 'UNKNOWN',
    label: 'Consultando',
    badgeLabel: 'Consultando',
    icon: Radio,
    badgeClass: 'bg-bg text-ink-muted border-line',
    borderToken: 'var(--color-border)',
    textClass: 'text-ink-muted',
    kpiColor: 'brand',
    markerClass: 'bg-surface text-ink border-2 border-line rounded-full',
    innerRotate: '',
    description: 'Consultando el clima más reciente de la zona.',
    mitigationAction: 'Esperando la actualización de los datos de la estación.'
  }
};

/**
 * Clasifica una temperatura en °C usando la constante central única.
 */
export function getRiskFromTemp(tempC) {
  if (tempC === null || tempC === undefined || isNaN(Number(tempC))) {
    return RISK_DEFINITIONS.UNKNOWN;
  }
  const value = Number(tempC);
  if (value <= FROST_RISK_THRESHOLDS.SEVERE_MAX_C) {
    return RISK_DEFINITIONS.SEVERE;
  }
  if (value <= FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C) {
    return RISK_DEFINITIONS.PREVENTIVE;
  }
  return RISK_DEFINITIONS.SAFE;
}

/**
 * Obtiene la definición visual a partir del código de alerta ('RED', 'YELLOW', 'GREEN' o español).
 */
export function getRiskFromLevel(level) {
  const norm = (level || '').toUpperCase();
  if (norm === 'RED' || norm === 'ROJO' || norm === 'SEVERE') {
    return RISK_DEFINITIONS.SEVERE;
  }
  if (norm === 'YELLOW' || norm === 'AMARILLO' || norm === 'PREVENTIVE') {
    return RISK_DEFINITIONS.PREVENTIVE;
  }
  if (norm === 'GREEN' || norm === 'VERDE' || norm === 'SAFE') {
    return RISK_DEFINITIONS.SAFE;
  }
  return RISK_DEFINITIONS.SAFE;
}
