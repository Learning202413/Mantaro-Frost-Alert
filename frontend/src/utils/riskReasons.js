import { FROST_RISK_THRESHOLDS } from '../constants/riskThresholds';
import { TEXTOS } from '../i18n/textos.es';

/**
 * Umbrales explícitos presentes en el sistema para traducir variables a razones en lenguaje de campo:
 * - Humedad baja: < 50 % (documentado en la base de calibración del modelo)
 * - Viento muy bajo: < 1.5 m/s (calma atmosférica documentada en el modelo)
 * - Temperatura fría desde la tarde: < 10.0 °C a las 6:00 p. m.
 * - Mínima previa baja: <= 2.0 °C (FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)
 *
 * Nota: No se incluyen "presión alta" ni "caída fuerte de temperatura en la tarde"
 * porque no existe un umbral numérico definido en el modelo/código para activarlos.
 */
export function translateRiskReasons(inputs) {
  if (!inputs) {
    return [TEXTOS.razones.sinFactoresCriticos];
  }

  const reasons = [];

  const rh = inputs.relativeHumidity18;
  if (rh !== null && rh !== undefined && !isNaN(Number(rh)) && Number(rh) < 50) {
    reasons.push(TEXTOS.razones.humedadBaja);
  }

  const wind = inputs.windSpeed18;
  if (wind !== null && wind !== undefined && !isNaN(Number(wind)) && Number(wind) < 1.5) {
    reasons.push(TEXTOS.razones.vientoBajo);
  }

  const temp18 = inputs.airTemp18;
  if (temp18 !== null && temp18 !== undefined && !isNaN(Number(temp18)) && Number(temp18) < 10.0) {
    reasons.push(TEXTOS.razones.tardeFria);
  }

  const minToday = inputs.minTempToday;
  if (
    minToday !== null &&
    minToday !== undefined &&
    !isNaN(Number(minToday)) &&
    Number(minToday) <= FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C
  ) {
    reasons.push(TEXTOS.razones.madrugadaPreviaFria);
  }

  if (reasons.length === 0) {
    return [TEXTOS.razones.sinFactoresCriticos];
  }

  return reasons.slice(0, 4);
}

/**
 * Calificadores individuales basados únicamente en los umbrales explícitos del sistema.
 * Si no existe umbral definido en el proyecto para el rango, devuelve null (sin inventar).
 */
export function getFieldQualifiers(inputs) {
  if (!inputs) {
    return { temp6pm: null, humidity: null, wind: null };
  }

  const temp18 = inputs.airTemp18;
  const rh18 = inputs.relativeHumidity18;
  const wind18 = inputs.windSpeed18;

  return {
    temp6pm:
      temp18 !== null && temp18 !== undefined && !isNaN(Number(temp18)) && Number(temp18) < 10.0
        ? 'fría'
        : null,
    humidity:
      rh18 !== null && rh18 !== undefined && !isNaN(Number(rh18)) && Number(rh18) < 50
        ? 'baja'
        : null,
    wind:
      wind18 !== null && wind18 !== undefined && !isNaN(Number(wind18)) && Number(wind18) < 1.5
        ? 'casi nada'
        : null
  };
}
