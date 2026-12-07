import { TEXTOS } from '../i18n/textos.es';

const UNIDADES = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve'
];

const DECENAS = [
  '',
  '',
  'veinte',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa'
];

const CENTENAS = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos'
];

export function enteroAPalabrasEs(n: number): string {
  const num = Math.trunc(Math.abs(n));
  if (!Number.isFinite(num)) return '';
  if (num < 30) return UNIDADES[num];
  if (num < 100) {
    const d = Math.floor(num / 10);
    const u = num % 10;
    return u === 0 ? DECENAS[d] : `${DECENAS[d]} y ${UNIDADES[u]}`;
  }
  if (num === 100) return 'cien';
  if (num < 1000) {
    const c = Math.floor(num / 100);
    const resto = num % 100;
    return resto === 0 ? CENTENAS[c] : `${CENTENAS[c]} ${enteroAPalabrasEs(resto)}`;
  }
  if (num < 10000) {
    const m = Math.floor(num / 1000);
    const resto = num % 1000;
    const pref = m === 1 ? 'mil' : `${enteroAPalabrasEs(m)} mil`;
    return resto === 0 ? pref : `${pref} ${enteroAPalabrasEs(resto)}`;
  }
  return String(num);
}

/**
 * Convierte un número decimal o negativo a palabras naturales en español.
 * Ej: "8.9" -> "ocho punto nueve", "−1.5" -> "menos uno punto cinco".
 */
export function numeroAPalabrasEs(valor: number | string): string {
  const cleaned = String(valor)
    .trim()
    .replace(/\u2212/g, '-')
    .replace(',', '.');
  if (!cleaned) return '';

  const isNegative = cleaned.startsWith('-');
  const unsigned = isNegative ? cleaned.slice(1) : cleaned;
  const [intPart, decPart] = unsigned.split('.');

  const intNum = Number(intPart);
  if (!Number.isFinite(intNum)) return String(valor);

  const intWords = enteroAPalabrasEs(intNum);
  const prefix = isNegative && (intNum !== 0 || (decPart && Number(decPart) !== 0)) ? 'menos ' : '';

  if (!decPart || decPart.length === 0) {
    return `${prefix}${intWords}`;
  }

  // Para decimales de un dígito o cortos ("8.9" -> "ocho punto nueve"; "0.05" -> "cero punto cero cinco")
  let decWords = '';
  if (decPart.startsWith('0') && decPart.length > 1) {
    decWords = decPart
      .split('')
      .map((d) => enteroAPalabrasEs(Number(d)))
      .join(' ');
  } else {
    decWords = enteroAPalabrasEs(Number(decPart));
  }

  return `${prefix}${intWords} punto ${decWords}`;
}

export function temperaturaAHablado(valor: number | string): string {
  const cleaned = String(valor).trim().replace(/\u2212/g, '-');
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return String(valor);
  if (!cleaned.includes('.') && Math.abs(num) === 1) {
    return num < 0 ? 'menos un grado' : 'un grado';
  }
  return `${numeroAPalabrasEs(cleaned)} grados`;
}

export function velocidadVientoAHablado(valor: number | string): string {
  const cleaned = String(valor).trim().replace(/\u2212/g, '-');
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return String(valor);
  if (!cleaned.includes('.') && num === 1) {
    return 'un metro por segundo';
  }
  return `${numeroAPalabrasEs(cleaned)} metros por segundo`;
}

export function porcentajeAHablado(valor: number | string): string {
  return `${numeroAPalabrasEs(valor)} por ciento`;
}

/**
 * Convierte horas 12h (ej. "5:30 a. m.", "6:00 p. m.") a español hablado natural.
 */
export function horaAHablado(textoHora: string): string {
  const norm = String(textoHora || '')
    .replace(/\u00A0/g, ' ')
    .trim();
  const match = norm.match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])\.\s*m\.$/i);
  if (!match) return norm;

  const hora = Number(match[1]);
  const minuto = match[2] ? Number(match[2]) : 0;
  const periodo = match[3].toLowerCase();

  let parteHora = enteroAPalabrasEs(hora);
  if (hora === 1) parteHora = 'una';

  let parteMin = '';
  if (minuto === 15) parteMin = ' y cuarto';
  else if (minuto === 30) parteMin = ' y media';
  else if (minuto === 45) parteMin = ' y cuarenta y cinco';
  else if (minuto > 0) parteMin = ` y ${enteroAPalabrasEs(minuto)}`;

  let momento = 'de la mañana';
  if (periodo === 'p') {
    momento = hora === 12 || hora < 7 ? 'de la tarde' : 'de la noche';
  }

  return `${parteHora}${parteMin} ${momento}`;
}

/**
 * Reemplaza números con unidades y horas dentro de cualquier frase para que el lector los pronuncie naturalmente.
 */
export function normalizarFraseParaVoz(frase: string): string {
  let out = String(frase || '').replace(/\u00A0/g, ' ');

  out = out.replace(/(\d{1,2}(?::\d{2})?)\s*([ap])\.\s*m\./gi, (_, h: string, ap: string) =>
    horaAHablado(`${h} ${ap}. m.`)
  );

  out = out.replace(/([-\u2212]?\d+(?:\.\d+)?)\s*°\s*C/gi, (_, n: string) =>
    temperaturaAHablado(n)
  );

  out = out.replace(/(\d+(?:\.\d+)?)\s*m\s*\/\s*s/gi, (_, n: string) =>
    velocidadVientoAHablado(n)
  );

  out = out.replace(/(\d+(?:\.\d+)?)\s*%/g, (_, n: string) =>
    porcentajeAHablado(n)
  );

  return out.replace(/\s+/g, ' ').trim();
}

export interface GuionLecturaInput {
  zona: string;
  esMadrugada: boolean;
  nivelRiesgo: string;
  temperaturaMinC: number | null | undefined;
  horaMasFria?: string;
  margenErrorC?: number;
  recomendaciones?: Array<{ texto: string }>;
}

/**
 * Construye la lista ordenada de frases naturales del aviso a partir de los mismos datos mostrados en pantalla.
 */
export function construirGuionLectura({
  zona,
  esMadrugada,
  nivelRiesgo,
  temperaturaMinC,
  horaMasFria = TEXTOS.app.horaMinimaAmanecer,
  margenErrorC = 0.9,
  recomendaciones = []
}: GuionLecturaInput): string[] {
  if (
    temperaturaMinC === null ||
    temperaturaMinC === undefined ||
    Number.isNaN(Number(temperaturaMinC))
  ) {
    return [];
  }

  const periodoTexto = esMadrugada
    ? TEXTOS.riesgo.etiquetaEstaMadrugada
    : TEXTOS.riesgo.etiquetaEstaNoche;

  const tempFormateada = Number(temperaturaMinC).toFixed(1);
  const margenFormateado = Number(margenErrorC).toFixed(1);

  const frases: string[] = [
    `Aviso de QASA WILLAY para ${zona}.`,
    `${periodoTexto}: ${nivelRiesgo}.`,
    `Temperatura mínima esperada: ${temperaturaAHablado(tempFormateada)}. Hora más fría: ${horaAHablado(horaMasFria)}.`,
    `Margen típico de error: más o menos ${temperaturaAHablado(margenFormateado)}.`
  ];

  const topRecs = (recomendaciones || []).slice(0, 3);
  if (topRecs.length > 0) {
    frases.push('Qué hacer:');
    for (const rec of topRecs) {
      if (rec?.texto) {
        frases.push(normalizarFraseParaVoz(rec.texto));
      }
    }
  }

  frases.push('Son consejos generales. Consulta a un técnico agrario para tu cultivo.');

  return frases;
}
