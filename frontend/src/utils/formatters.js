import {
  NBSP,
  HORA_6_PM,
  formatearDecimal,
  formatearTemp,
  formatearHora12Peru,
  formatearHumedad,
  formatearViento,
  formatearLluvia,
  formatearPresion,
  formatearAltura,
  formatearUmbralTemp
} from './formato';

/**
 * Formateadores únicos para toda la aplicación (Regla UX #4 y #6).
 * - Zona horaria: America/Lima
 * - Decimales siempre con punto (.)
 * - Fechas: dd/mm/aaaa o "dom 6 dic"
 * - Horas: formato 12 h con espacios de no separación (U+00A0)
 */

const PERU_TZ = 'America/Lima';

const PERU_ISO_DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: PERU_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

const PERU_HOUR_MINUTE_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: PERU_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

const PERU_SHORT_DATE_FMT = new Intl.DateTimeFormat('es-PE', {
  timeZone: PERU_TZ,
  weekday: 'short',
  day: 'numeric',
  month: 'short'
});

const PERU_DDMMYYYY_FMT = new Intl.DateTimeFormat('es-PE', {
  timeZone: PERU_TZ,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});

export const formatDecimal = formatearDecimal;
export const formatTemp = formatearTemp;
export const formatHumidity = formatearHumedad;
export const formatWind = formatearViento;
export const formatRain = formatearLluvia;
export const formatPressure = formatearPresion;
export const formatElevation = formatearAltura;
export const formatThresholdTemp = formatearUmbralTemp;
export const formatTime12h = formatearHora12Peru;
export { NBSP, HORA_6_PM };

/**
 * Devuelve la fecha actual en Perú en formato YYYY-MM-DD (para inputs type="date" y API).
 */
export function getTodayPeruISO(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  return PERU_ISO_DATE_FMT.format(d);
}

/**
 * Devuelve { hour, minute } actuales en la zona horaria America/Lima (0-23).
 */
export function getPeruHourMinute(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = PERU_HOUR_MINUTE_FMT.formatToParts(d);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return { hour, minute };
}

/**
 * Calcula si ya pasaron las 6:00 p. m. en Perú y cuánto falta si aún no son las 6:00 p. m.
 */
export function getCountdownTo6PM(dateInput = new Date()) {
  const { hour, minute } = getPeruHourMinute(dateInput);
  const currentTotalMin = hour * 60 + minute;
  const targetMin = 18 * 60; // 6:00 p. m.

  if (currentTotalMin >= targetMin) {
    return { isAfter6PM: true, hoursLeft: 0, minutesLeft: 0, text: 'Disponible ahora' };
  }

  const diff = targetMin - currentTotalMin;
  const hoursLeft = Math.floor(diff / 60);
  const minutesLeft = diff % 60;

  if (hoursLeft === 0) {
    return {
      isAfter6PM: false,
      hoursLeft,
      minutesLeft,
      text: `Faltan ${minutesLeft} min`
    };
  }
  if (minutesLeft === 0) {
    return {
      isAfter6PM: false,
      hoursLeft,
      minutesLeft,
      text: `Faltan ${hoursLeft} h`
    };
  }
  return {
    isAfter6PM: false,
    hoursLeft,
    minutesLeft,
    text: `Faltan ${hoursLeft} h ${minutesLeft} min`
  };
}

/**
 * Clasifica la hora actual de Perú (America/Lima) en una de las 3 ventanas del pronóstico:
 * - DAWN: 00:00 a 05:59 (madrugada en curso, rige el pronóstico de las 6:00 p. m. de ayer)
 * - DAYTIME: 06:00 a 17:59 (madrugada ya pasó, esperando corte de las 6:00 p. m. de hoy)
 * - EVENING: 18:00 a 23:59 (pronóstico vigente de las 6:00 p. m. de hoy)
 */
export function getTimeWindowPeru(dateInput = new Date()) {
  const { hour, minute } = getPeruHourMinute(dateInput);
  const period = hour < 6 ? 'DAWN' : hour < 18 ? 'DAYTIME' : 'EVENING';
  return {
    period,
    hour,
    minute,
    countdown: getCountdownTo6PM(dateInput)
  };
}

export function formatDateShort(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '--';

  const parts = PERU_SHORT_DATE_FMT.formatToParts(d);

  const weekday = (parts.find((p) => p.type === 'weekday')?.value || '').replace(/\./g, '').toLowerCase();
  const day = parts.find((p) => p.type === 'day')?.value || '';
  const month = (parts.find((p) => p.type === 'month')?.value || '').replace(/\./g, '').toLowerCase();

  return `${weekday} ${day} ${month}`.trim();
}

/**
 * Formato de fecha amigable con primera letra mayúscula: ej. "Sáb 6 dic".
 */
export function formatDateWords(dateInput) {
  if (!dateInput) return '--';
  let d;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    d = new Date(`${dateInput.trim()}T12:00:00-05:00`);
  } else {
    d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  }
  const raw = formatDateShort(d);
  if (!raw || raw === '--') return '--';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/**
 * Verifica si una fecha YYYY-MM-DD o ISO cae dentro de los últimos N días (inclusive).
 */
export function isWithinLastDays(dateInput, days = 30) {
  if (!dateInput) return false;
  let d;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    d = new Date(`${dateInput.trim()}T12:00:00-05:00`);
  } else {
    d = new Date(dateInput);
  }
  if (isNaN(d.getTime())) return false;
  const now = Date.now();
  const diffMs = now - d.getTime();
  return diffMs <= days * 24 * 60 * 60 * 1000 && diffMs >= -2 * 24 * 60 * 60 * 1000;
}

export function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '--';
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [yyyy, mm, dd] = dateInput.trim().split('-');
    return `${dd}/${mm}/${yyyy}`;
  }
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);

  const parts = PERU_DDMMYYYY_FMT.formatToParts(d);

  const dd = parts.find((p) => p.type === 'day')?.value || '';
  const mm = parts.find((p) => p.type === 'month')?.value || '';
  const yyyy = parts.find((p) => p.type === 'year')?.value || '';
  return `${dd}/${mm}/${yyyy}`;
}

export function formatDateTimePeru(dateInput = new Date()) {
  return `${formatDateShort(dateInput)} · ${formatTime12h(dateInput)}`;
}

/**
 * Fecha y hora con coma: ej. "dom 6 dic, 11:55\u00A0p.\u00A0m."
 */
export function formatDateTimeCommaPeru(dateInput = new Date()) {
  const fecha = formatDateShort(dateInput);
  const hora = formatTime12h(dateInput);
  if (fecha === '--' || hora === '--') return '--';
  return `${fecha}, ${hora}`;
}

export function formatUpdatedAgo(lastUpdatedMs, nowMs = Date.now()) {
  if (!lastUpdatedMs) return 'Sin actualizar';
  const diffMin = Math.max(0, Math.floor((nowMs - lastUpdatedMs) / 60000));
  if (diffMin === 0) return 'Actualizado hace menos de 1 min';
  if (diffMin === 1) return 'Actualizado hace 1 min';
  return `Actualizado hace ${diffMin} min`;
}
