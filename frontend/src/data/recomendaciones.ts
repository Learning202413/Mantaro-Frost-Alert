import {
  HORA_2_AM,
  HORA_7_PM,
  HORA_10_PM,
  HORA_6_PM
} from '../utils/formato';

export type NivelRiesgo = 'SEVERE' | 'PREVENTIVE' | 'SAFE';

export type TipoAccion = 'riego' | 'cobertura' | 'vigilancia' | 'manejo';

export type EstadoValidacion = 'validada' | 'pendiente';

export type IconoRecomendacion = 'droplets' | 'shield' | 'eye' | 'sprout' | 'check';

export interface Recomendacion {
  id: string;
  nivel: NivelRiesgo;
  tipoAccion: TipoAccion;
  texto: string;
  icono: IconoRecomendacion;
  motivo: string;
  fuente: string;
  estado: EstadoValidacion;
}

/**
 * Tabla matriz (nivel de riesgo × tipo de acción) derivada únicamente de las recomendaciones
 * ya existentes en el sistema, reescritas en lenguaje de campo (verbo al inicio, <= 12 palabras).
 * Todas figuran con estado "pendiente" hasta ser validadas por un ingeniero agrónomo con fuente.
 */
export const RECOMENDACIONES: Recomendacion[] = [
  // Helada probable (SEVERE)
  {
    id: 'sev-riego',
    nivel: 'SEVERE',
    tipoAccion: 'riego',
    texto: `Enciende el riego por aspersión a las ${HORA_2_AM}`,
    icono: 'droplets',
    motivo: 'El agua libera calor al congelarse y ayuda a proteger las hojas.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'sev-cobertura',
    nivel: 'SEVERE',
    tipoAccion: 'cobertura',
    texto: `Tapa los cultivos sensibles antes de las ${HORA_7_PM}`,
    icono: 'shield',
    motivo: 'Las cubiertas evitan que el calor del suelo escape hacia el cielo.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'sev-vigilancia',
    nivel: 'SEVERE',
    tipoAccion: 'vigilancia',
    texto: `Vigila las partes bajas desde las ${HORA_10_PM}`,
    icono: 'eye',
    motivo: 'El aire frío pesa más y se acumula primero en las hondonadas.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },

  // Precaución (PREVENTIVE)
  {
    id: 'prev-riego',
    nivel: 'PREVENTIVE',
    tipoAccion: 'riego',
    texto: 'Mantén el suelo húmedo con un riego ligero en la tarde.',
    icono: 'droplets',
    motivo: 'La tierra húmeda conserva mejor el calor que la tierra seca.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'prev-cobertura',
    nivel: 'PREVENTIVE',
    tipoAccion: 'cobertura',
    texto: 'Alista las mantas por si baja más la temperatura.',
    icono: 'shield',
    motivo: 'Tenerlas listas permite cubrir los surcos rápido si aparece escarcha.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'prev-vigilancia',
    nivel: 'PREVENTIVE',
    tipoAccion: 'vigilancia',
    texto: `Revisa las parcelas bajas a las ${HORA_10_PM}`,
    icono: 'eye',
    motivo: 'La escarcha suele aparecer primero en las zonas bajas del valle.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'prev-manejo',
    nivel: 'PREVENTIVE',
    tipoAccion: 'manejo',
    texto: 'Evita aplicar abonos foliares en días con aviso de frío.',
    icono: 'sprout',
    motivo: 'Los brotes recién abonados se vuelven más tiernos frente al frío.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },

  // Sin riesgo (SAFE)
  {
    id: 'safe-manejo',
    nivel: 'SAFE',
    tipoAccion: 'manejo',
    texto: 'Trabaja con normalidad en tus cultivos durante la jornada.',
    icono: 'check',
    motivo: 'No se esperan temperaturas de congelación que dañen el cultivo.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'safe-riego',
    nivel: 'SAFE',
    tipoAccion: 'riego',
    texto: 'Mantén tu riego habitual sin medidas extra contra helada.',
    icono: 'droplets',
    motivo: 'El clima nocturno se mantiene por encima del nivel de riesgo.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  },
  {
    id: 'safe-vigilancia',
    nivel: 'SAFE',
    tipoAccion: 'vigilancia',
    texto: `Consulta el nuevo aviso mañana a las ${HORA_6_PM}`,
    icono: 'eye',
    motivo: 'Las noches despejadas pueden enfriar distinto de un día a otro.',
    fuente: 'Pendiente de documentar',
    estado: 'pendiente'
  }
];

export function getRecomendacionesPorNivel(nivel: NivelRiesgo | string): Recomendacion[] {
  const validNivel: NivelRiesgo =
    nivel === 'SEVERE' || nivel === 'PREVENTIVE' || nivel === 'SAFE' ? nivel : 'SAFE';
  return RECOMENDACIONES.filter((item) => item.nivel === validNivel);
}
