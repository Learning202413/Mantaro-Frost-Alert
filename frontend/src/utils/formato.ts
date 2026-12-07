/**
 * Utilidad central para formatear horas, temperaturas y unidades con espacios
 * de no separación (U+00A0) para evitar quiebres de línea incómodos en móvil y escritorio.
 */

export const NBSP = '\u00A0';

const PERU_TZ = 'America/Lima';

/**
 * Reemplaza espacios normales dentro de expresiones "a. m." / "p. m." y entre
 * el número de hora y su periodo por espacios de no separación (U+00A0).
 */
export function fijarEspaciosHora(texto: string): string {
  if (!texto) return '';
  return String(texto).replace(
    /(\d{1,2}(?::\d{2})?)\s+([ap])\.\s*m\./gi,
    (_, hora: string, ap: string) => `${hora}${NBSP}${ap.toLowerCase()}.${NBSP}m.`
  );
}

/**
 * Formatea una hora fija (ej. 6, 0, 'pm' -> "6:00\u00A0p.\u00A0m." o 6, null, 'pm' -> "6\u00A0p.\u00A0m.").
 */
export function formatearHoraFija(
  hora: number,
  minuto: number | null,
  periodo: 'am' | 'pm'
): string {
  const horaStr =
    minuto === null || minuto === undefined
      ? String(hora)
      : `${hora}:${String(minuto).padStart(2, '0')}`;
  const periodoStr = periodo === 'am' ? `a.${NBSP}m.` : `p.${NBSP}m.`;
  return `${horaStr}${NBSP}${periodoStr}`;
}

export const HORA_6_PM = formatearHoraFija(6, 0, 'pm');
export const HORA_6_CORTO_PM = formatearHoraFija(6, null, 'pm');
export const HORA_530_AM = formatearHoraFija(5, 30, 'am');
export const HORA_12_AM = formatearHoraFija(12, 0, 'am');
export const HORA_7_AM = formatearHoraFija(7, 0, 'am');
export const HORA_12_PM = formatearHoraFija(12, 0, 'pm');
export const HORA_2_AM = formatearHoraFija(2, 0, 'am');
export const HORA_7_PM = formatearHoraFija(7, 0, 'pm');
export const HORA_10_PM = formatearHoraFija(10, 0, 'pm');

/**
 * Formatea una fecha/hora en zona horaria America/Lima con formato 12 h y U+00A0:
 * ej. "12:47\u00A0a.\u00A0m."
 */
export function formatearHora12Peru(fecha: Date | string | number = new Date()): string {
  const d = fecha instanceof Date ? fecha : new Date(fecha);
  if (isNaN(d.getTime())) return '--';

  const parts = new Intl.DateTimeFormat('es-PE', {
    timeZone: PERU_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).formatToParts(d);

  const hour = parts.find((p) => p.type === 'hour')?.value || '';
  const minute = parts.find((p) => p.type === 'minute')?.value || '';
  const rawPeriod = (parts.find((p) => p.type === 'dayPeriod')?.value || '').toLowerCase();
  const period = rawPeriod.includes('a') ? `a.${NBSP}m.` : `p.${NBSP}m.`;

  return `${hour}:${minute}${NBSP}${period}`;
}

/**
 * Formatea un rango horario permitiendo salto solo antes de "a <horaFin>":
 * ej. "12:00\u00A0a.\u00A0m. a\u00A07:00\u00A0a.\u00A0m."
 */
export function formatearRangoHoras(horaInicio: string, horaFin: string): string {
  return `${horaInicio} a${NBSP}${horaFin}`;
}

/**
 * Formatea un número decimal siempre con punto (.)
 */
export function formatearDecimal(valor: unknown, decimales = 1): string {
  if (valor === null || valor === undefined || valor === '' || isNaN(Number(valor))) {
    return '--';
  }
  return Number(valor).toFixed(decimales);
}

/**
 * Formatea un valor numérico con su unidad unido por U+00A0 (ej. "13.0\u00A0°C", "0.2\u00A0m/s").
 */
export function formatearConUnidad(
  valor: unknown,
  unidad: string,
  decimales = 1
): string {
  const formatted = formatearDecimal(valor, decimales);
  return formatted === '--' ? '--' : `${formatted}${NBSP}${unidad}`;
}

export function formatearTemp(valor: unknown, decimales = 1): string {
  return formatearConUnidad(valor, '°C', decimales);
}

export function formatearHumedad(valor: unknown, decimales = 0): string {
  return formatearConUnidad(valor, '%', decimales);
}

export function formatearViento(valor: unknown, decimales = 1): string {
  return formatearConUnidad(valor, 'm/s', decimales);
}

export function formatearLluvia(valor: unknown, decimales = 1): string {
  return formatearConUnidad(valor, 'mm', decimales);
}

export function formatearPresion(valor: unknown, decimales = 1): string {
  return formatearConUnidad(valor, 'hPa', decimales);
}

export function formatearAltura(valor: unknown): string {
  return formatearConUnidad(valor, 'm', 0);
}

/**
 * Formatea un umbral numérico de temperatura sin ".0" cuando es entero (ej. 1 -> "1\u00A0°C").
 */
export function formatearUmbralTemp(valor: number): string {
  if (valor === null || valor === undefined || isNaN(Number(valor))) return '--';
  const num = Number(valor);
  const numStr = Number.isInteger(num) ? String(num) : num.toFixed(1);
  return `${numStr}${NBSP}°C`;
}
