import { RISK_DEFINITIONS } from '@/constants/riskThresholds';
import { formatDecimal } from '@/utils/formatters';

const MAGNUS_A = 17.27;
const MAGNUS_B = 237.7;

/**
 * Calcula punto de rocío (Td) y depresión térmica usando la fórmula de Magnus.
 */
export function calculateMagnusDewPoint(tempC, relativeHumidity) {
  if (
    tempC === undefined ||
    tempC === null ||
    relativeHumidity === undefined ||
    relativeHumidity === null
  ) {
    return null;
  }

  const temp = Number(tempC);
  const rh = Number(relativeHumidity);
  if (Number.isNaN(temp) || Number.isNaN(rh) || rh <= 0 || rh > 100) {
    return null;
  }

  const alpha = (MAGNUS_A * temp) / (MAGNUS_B + temp) + Math.log(rh / 100);
  const td = (MAGNUS_B * alpha) / (MAGNUS_A - alpha);
  const depression = temp - td;

  return { td, depression, rh };
}

/**
 * Diagnóstico de punto de rocío para la vista Mapa.
 */
export function getDewPointInfo(temp, rh) {
  const metrics = calculateMagnusDewPoint(temp, rh);
  if (!metrics) {
    return { dewPoint: '--', depression: '--', type: 'Sin lectura' };
  }

  const { td, depression, rh: humidity } = metrics;
  let type = 'Ambiente normal';
  if (td <= 0 && depression <= 2.5) {
    type = 'Escarcha en las hojas (helada blanca)';
  } else if (td < 0 && humidity < 48) {
    type = 'Aire muy seco (riesgo de helada negra)';
  }

  return {
    dewPoint: formatDecimal(td, 1),
    depression: formatDecimal(depression, 1),
    type
  };
}

/**
 * Análisis detallado de punto de rocío para el simulador manual en Modo técnico.
 */
export function analyzeDewPointRisk(tempInput, rhInput) {
  const temp = parseFloat(tempInput);
  const rh = parseFloat(rhInput);
  const metrics = calculateMagnusDewPoint(temp, rh);
  if (!metrics) return null;

  const { td, depression, rh: humidity } = metrics;
  let risk = RISK_DEFINITIONS.SAFE;
  let label = 'Sin riesgo · Punto de rocío seguro';

  if (td <= 0 && depression <= 2.5) {
    risk = RISK_DEFINITIONS.PREVENTIVE;
    label = 'Precaución · Riesgo de helada blanca (escarcha)';
  } else if (td < 0 && humidity < 48) {
    risk = RISK_DEFINITIONS.SEVERE;
    label = 'Helada probable · Riesgo extremo de helada negra (seca)';
  } else if (td <= 2.0) {
    risk = RISK_DEFINITIONS.PREVENTIVE;
    label = 'Precaución · Condición térmica muy fría';
  }

  return {
    dewPoint: formatDecimal(td, 1),
    depression: formatDecimal(depression, 1),
    label,
    risk
  };
}
