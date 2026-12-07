import { FROST_RISK_THRESHOLDS } from '../constants/riskThresholds';
import {
  NBSP,
  HORA_6_PM,
  HORA_6_CORTO_PM,
  HORA_530_AM,
  HORA_12_AM,
  HORA_7_AM,
  HORA_12_PM,
  formatearRangoHoras,
  formatearUmbralTemp,
  formatearConUnidad
} from '../utils/formato';

/**
 * Todos los textos visibles de la interfaz centralizados en español claro (Regla UX #3).
 * Las vistas normales usan lenguaje de campo. Los términos técnicos viven solo en `modoTecnico`.
 */
export const TEXTOS = {
  app: {
    nombre: 'QASA WILLAY',
    subtitulo: 'Alertas para el campo',
    valle: 'Valle del Mantaro',
    region: 'Junín, Perú',
    horaClaveLectura: HORA_6_PM,
    horaClaveCorta: HORA_6_CORTO_PM,
    aLas6CortoPm: `a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    horaMinimaAmanecer: HORA_530_AM,
    margenError: `Margen típico de error: ±${formatearConUnidad(0.9, '°C', 1)}`,
    zonaHoraria: 'America/Lima'
  },

  nav: {
    ariaPrincipal: 'Menú principal',
    ariaMovil: 'Navegación principal móvil',
    hoy: 'Hoy',
    mapa: 'Mapa',
    historial: 'Historial',
    mas: 'Más',
    comoFunciona: 'Cómo funciona esta alerta',
    modoTecnico: 'Modo técnico',
    ajustes: 'Ajustes'
  },

  acciones: {
    reintentar: 'Reintentar',
    actualizar: 'Actualizar',
    actualizarDatos: 'Actualizar datos',
    cerrar: 'Cerrar',
    escuchar: 'Escuchar',
    eliminar: 'Eliminar',
    ver: 'Ver',
    verMas: 'Ver más',
    ocultar: 'Ocultar',
    deshacer: 'Deshacer',
    verDetalle: 'Ver detalle',
    verDetalles: 'Ver detalles',
    verDetallesPronostico: 'Ver detalles del pronóstico',
    cambiarZona: 'Cambiar zona',
    cerrarLista: 'Cerrar lista',
    exportarCsv: 'Exportar CSV',
    irAHoy: 'Ir a Hoy',
    cancelar: 'Cancelar',
    confirmarEliminar: 'Sí, eliminar',
    salirDemo: 'Salir de la demostración',
    copiarWhatsApp: 'Copiar resumen para WhatsApp o SMS',
    resumenCopiado: 'Resumen copiado',
    irModoTecnico: 'Ir a Modo técnico',
    verPronosticoManana: 'Ver pronóstico para mañana',
    verExplicacion: 'Ver explicación',
    abrirModoTecnico: 'Abrir modo técnico',
    cargarEnFormulario: 'Cargar en formulario manual',
    cargarCorto: 'Cargar'
  },

  encabezado: {
    actualizando: 'Actualizando...',
    sinActualizar: 'Sin actualizar',
    haceMenosDeUnMin: 'Actualizado hace menos de 1 min',
    haceUnMin: 'Actualizado hace 1 min',
    haceMinutos: (min) => `Actualizado hace ${min} min`,
    sinConexion: `Sin conexión a internet. Mostrando la última lectura de las ${HORA_6_PM}.`,
    errorActualizar: `No pudimos actualizar los datos. Mostrando la última lectura de las ${HORA_6_PM}.`,
    bannerDemo: 'Modo demostración: estos datos no son reales'
  },

  riesgo: {
    sinRiesgo: 'Sin riesgo',
    precaucion: 'Precaución',
    heladaProbable: 'Helada probable',
    consultando: 'Consultando',
    titularEstaNoche: {
      SAFE: 'Esta noche: Sin riesgo',
      PREVENTIVE: 'Esta noche: Precaución',
      SEVERE: 'Esta noche: Helada probable',
      UNKNOWN: 'Esta noche: Consultando'
    },
    titularEstaMadrugada: {
      SAFE: 'Esta madrugada: Sin riesgo',
      PREVENTIVE: 'Esta madrugada: Precaución',
      SEVERE: 'Esta madrugada: Helada probable',
      UNKNOWN: 'Esta madrugada: Consultando'
    },
    etiquetaEstaMadrugada: 'Esta madrugada',
    etiquetaEstaNoche: 'Esta noche',
    descripciones: {
      SAFE: 'Noche tranquila. Puedes seguir con tus labores normales.',
      PREVENTIVE: 'Precaución: puede aparecer escarcha en hondonadas y cultivos bajos.',
      SEVERE: 'Helada probable: puede dañar brotes, flores y hojas tiernas.',
      UNKNOWN: 'Consultando el clima más reciente de la zona.'
    },
    quePuedePasar: {
      SAFE: 'Sin riesgo: noche tranquila. Puedes seguir con tus labores normales.',
      PREVENTIVE: 'Precaución: puede aparecer escarcha en hondonadas y hojas cercanas al suelo.',
      SEVERE: 'Helada probable: puede dañar brotes, flores y hojas tiernas.',
      UNKNOWN: 'Consultando qué puede ocurrir esta noche.'
    },
    sugerenciaGeneral: 'Sugerencia general',
    consultaTecnicoAgrario: 'Consulta a un técnico agrario para tu cultivo.',
    sugerenciasGeneralesPie: 'Sugerencias generales. Consulta a un técnico agrario para tu cultivo.',
    leyendaUmbrales: (severeMax, preventiveMax) =>
      `Helada probable: ${formatearUmbralTemp(severeMax)} o menos · Precaución: hasta ${formatearUmbralTemp(preventiveMax)} · Sin riesgo: más de ${formatearUmbralTemp(preventiveMax)}`,
    umbralCorto: {
      SEVERE: `≤${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.SEVERE_MAX_C)}`,
      PREVENTIVE: `≤${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`,
      SAFE: `>${NBSP}${formatearUmbralTemp(FROST_RISK_THRESHOLDS.PREVENTIVE_MAX_C)}`
    }
  },

  glosario: {
    ariaBoton: (titulo) => `¿Qué significa ${titulo}?`,
    prefijoTitulo: '¿Qué significa',
    helada: {
      titulo: 'Helada',
      texto: `Cuando la temperatura baja a 0${NBSP}°C o menos y los cultivos pueden dañarse.`
    },
    humedad: {
      titulo: 'Humedad',
      texto: 'Entre más seco esté el aire, más rápido se enfría la noche.'
    },
    cieloDespejado: {
      titulo: 'Cielo despejado',
      texto: 'Sin nubes, el calor del suelo se escapa y hace más frío.'
    },
    vientoCalmo: {
      titulo: 'Viento calmo',
      texto: 'Sin viento, el aire frío se queda abajo, en el fondo del valle.'
    }
  },

  razones: {
    titulo: '¿Por qué lo decimos?',
    humedadBaja: 'El aire está seco.',
    vientoBajo: 'Casi no hay viento.',
    presionAlta: 'El cielo estará despejado.',
    caidaFuerteTarde: 'La temperatura está bajando rápido.',
    madrugadaPreviaFria: 'Ya hubo frío en las noches anteriores.',
    tardeFria: 'Hace frío desde la tarde.',
    sinFactoresCriticos: 'Las condiciones de la tarde no muestran señales fuertes de helada.'
  },

  hoy: {
    titulo: 'Hoy',
    subtitulo: '¿Habrá helada esta madrugada?',
    zonaSeleccionada: 'Zona',
    zonasSugeridas: 'Zonas sugeridas',
    elegirZonaTitulo: 'Elegir zona del valle',
    listoALas6pm: `El pronóstico de esta noche estará listo a las ${HORA_6_PM}.`,
    nuevoPronosticoHoy6pm: `Nuevo pronóstico hoy a las ${HORA_6_PM}.`,
    madrugadaDeHoy: (temp) => `Madrugada de hoy: mínima esperada ${temp}`,
    verEstimacionAdelantada: 'Ver estimación adelantada',
    ocultarEstimacionAdelantada: 'Volver al resumen de hoy',
    etiquetaAdelantada: 'Estimación adelantada',
    conDatosDe: (dia, hora) => `Con datos de ${dia} a las ${hora}`,
    conDatosPildora: (dia, hora) => `Con datos de ${dia}, ${hora}`,
    minimaEsperadaLabel: 'Mínima esperada',
    horaMasFriaLabel: 'Hora más fría',
    margenErrorLabel: 'Margen típico de error',
    margenValorCorto: `±${formatearConUnidad(0.9, '°C', 1)}`,
    horaMasFria: `Hora más fría: ${HORA_530_AM}`,
    margenTipicoCorto: `Margen típico ±${formatearConUnidad(0.9, '°C', 1)}`,
    explicacionMargenError: 'El pronóstico puede variar un poco de la temperatura real.',
    fuenteDatosSimple: 'Satélite y estación meteorológica',
    queHacerTitulo: 'Qué hacer esta noche',
    motivoPrefijo: 'Por qué sirve:',
    guardadoEl: (fecha, hora) => `Guardado el ${fecha} a las ${hora}`,
    ultimoRegistroGuardado: (fecha, hora) => `Último registro guardado: ${fecha} · ${hora}`,
    sinConexionError: 'Sin conexión a internet. Mostrando el último pronóstico guardado.',
    errorActualizar: 'No pudimos actualizar los datos ahora. Mostrando el último pronóstico guardado.',
    ejemploDemo: 'Ejemplo de demostración',
    sinDatosDisponibles: 'Aún no tenemos una lectura para mostrar',
    reintentarAyuda: (zona) => `Presiona "Reintentar" para volver a consultar el clima de ${zona}.`,
    modalTitulo: 'Detalles del aviso de hoy',
    cerrarDetallesAria: 'Cerrar detalles',
    detalleQuePuedePasar: 'Qué puede pasar con este nivel',
    detalleSeguridad: 'Qué tan seguros estamos',
    detalleRazones: 'Por qué decimos este riesgo',
    detalleActualizacion: 'Cuándo se actualizó y con qué datos',
    detalleUmbrales: 'Niveles de temperatura',
    detallePalabrasUsamos: 'Palabras que usamos',
    detalleLectura6pm: `Datos medidos a las ${HORA_6_PM}.`,
    campoZona: 'Zona',
    campoReferencia: 'Referencia',
    campoLecturaUsada: 'Lectura usada',
    campoGuardado: 'Guardado',
    campoFuente: 'Fuente',
    campoEstacionReferencia: 'Estación de referencia',
    campoAltura: 'Altura',
    campoFechaEvaluada: 'Fecha evaluada',
    campoTemp6pm: `Temperatura a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    campoHumedad6pm: `Humedad a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    campoHumedadAire: 'Humedad del aire',
    campoViento: 'Viento',
    campoLluviaTarde: 'Lluvia de la tarde',
    campoUmbral: 'Umbral de riesgo',
    resumenWhatsApp: ({ zona, titular, temp, acciones }) =>
      `QASA WILLAY · Aviso de heladas - ${zona}\n${titular}\nMínima esperada: ${temp} (hora más fría: ${HORA_530_AM})\nQué hacer:\n${acciones.map((a) => `- ${a}`).join('\n')}`
  },

  mapa: {
    titulo: 'Mapa de zonas del valle',
    subtitulo: '¿Dónde hay riesgo de helada en el Valle del Mantaro?',
    vistaLabel: 'Vista:',
    vistas: {
      osm: 'Estándar',
      satellite: 'Satelital',
      topo: 'Relieve'
    },
    kpiRiesgoValle: 'Riesgo de helada en el valle',
    kpiMinimaNoche: 'Mínima esperada esta noche',
    kpiMinimaSubtitulo: `Lectura de la madrugada de hoy (${formatearRangoHoras(HORA_12_AM, HORA_7_AM)})`,
    kpiZonasValle: 'Zonas del valle',
    kpiZonasSubtitulo: 'Chupaca, Huancayo, Concepción y Jauja',
    estacionesConHelada: (n) => `${n} zona(s) con helada probable`,
    estacionesConPrecaucion: (n) => `${n} zona(s) con precaución`,
    errorCargarZonas: 'No pudimos cargar las lecturas de las zonas del valle.',
    revisaConexion: 'Revisa tu conexión a internet e intenta nuevamente.',
    leyendaTitulo: 'Mapa de zonas del valle',
    heladaCorta: 'Helada',
    poligonoTooltip: 'Valle del Mantaro',
    popupVerDetalles: 'Ver detalles de esta zona',
    comoEstaAhora: 'Cómo está el clima ahora',
    datosDeAhora: 'Datos de ahora',
    temp6pm: `Temperatura a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    humedad6pm: `Humedad a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    viento: 'Viento',
    minimaHoy: 'Mínima de hoy',
    horarioManana: formatearRangoHoras(HORA_12_AM, HORA_7_AM),
    lluviaTarde: 'Lluvia de la tarde y último día',
    altura: 'Altura',
    puntoRocio: 'Punto de rocío',
    sequedad: 'Sequedad',
    condicion: 'Condición',
    queHacerZona: 'Qué hacer en esta zona',
    notaBotonPronostico: (zona) => `Calcula la temperatura esperada para las ${HORA_530_AM} en ${zona}.`
  },

  historial: {
    titulo: 'Historial de alertas',
    subtitulo: '¿Qué alertas se registraron antes en el Valle del Mantaro?',
    sinConexion: 'Sin conexión a internet. Mostrando las alertas guardadas en este teléfono.',
    resumen30Dias: (rojas, amarillas, verdes) =>
      `Últimos 30 días: ${rojas} noches con helada probable, ${amarillas} con precaución, ${verdes} sin riesgo`,
    seEsperaba: (temp) => `Se esperaba ${temp}`,
    zonaPorDefecto: 'Valle del Mantaro',
    buscarPlaceholder: 'Buscar por fecha (ej. 6 dic o 06/12/2026) o zona...',
    filtroLabel: 'Filtro:',
    filtroTodos: 'Todos',
    vacioTitulo: 'Aún no hay alertas guardadas',
    vacioSubtitulo: 'Consulta el pronóstico en "Hoy" para ver tus alertas registradas aquí.',
    vacioSinCoincidencias: 'No encontramos alertas con ese filtro o fecha.',
    errorCargar: 'No pudimos cargar el historial de alertas.',
    confirmarEliminarPregunta: '¿Eliminar esta alerta?',
    alertaEliminadaUndo: 'Alerta eliminada.',
    errorEliminar: 'No se pudo eliminar el registro. Intenta nuevamente.',
    sinDatosExportar: 'No hay alertas guardadas para exportar.',
    colMadrugada: 'Madrugada del día siguiente',
    colLectura6pm: `Lectura de las ${HORA_6_CORTO_PM}`,
    colTemp6pm: `Temperatura a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    colHumedad6pm: `Humedad a${NBSP}las${NBSP}${HORA_6_CORTO_PM}`,
    colMinimaEsperada: 'Mínima esperada de la madrugada',
    colRiesgo: 'Riesgo',
    colAcciones: 'Acciones',
    datosTecnicosCard: 'Datos técnicos del registro'
  },

  mas: {
    titulo: 'Más opciones',
    subtitulo: 'Consulta cómo funciona esta alerta, accede al modo técnico o revisa la información del proyecto.',
    cardComoFuncionaDesc: `Aprende de forma sencilla qué datos del clima usamos a las ${HORA_6_PM} para cuidar tus cultivos antes de la madrugada.`,
    cardModoTecnicoDesc: 'Estado de conexión y servicios, formulario manual completo, ejemplos y registros históricos del observatorio de Huancayo.',
    infoProyectoTitulo: 'Información del proyecto',
    infoProyectoDesc: 'QASA WILLAY es un sistema de alerta temprana de heladas diseñado para agricultores del Valle del Mantaro (Junín, Perú). Ayuda a decidir a tiempo cuándo encender el riego por aspersión o cubrir los cultivos.',
    zonasCubiertasTitulo: 'Zonas cubiertas en el valle',
    zonasCubiertasDesc: `Chupaca, Huancayo, Concepción y Jauja (entre 3,150${NBSP}m y 3,450${NBSP}m de altura).`,
    horaClaveTitulo: 'Hora clave de aviso',
    horaClaveDesc: `Lectura diaria de las ${HORA_6_PM} para anticipar la temperatura mínima de las ${HORA_530_AM} del día siguiente.`,
    referenciaTitulo: 'Referencia climática',
    referenciaDesc: `Calibrado con el Observatorio de Huancayo (Base IGP, 3,314${NBSP}msnm) y datos horarios de Open-Meteo.`,
    nivelesTitulo: 'Niveles del semáforo de riesgo'
  },

  comoFunciona: {
    titulo: 'Cómo funciona esta alerta',
    subtitulo: '¿Cómo sabe QASA WILLAY si habrá helada esta madrugada en el Valle del Mantaro?',
    pasosTitulo: 'En 3 pasos simples',
    pasosSubtitulo: 'Cada tarde revisamos el clima del valle para avisarte antes de la madrugada.',
    pasos: [
      {
        etiqueta: 'Paso 1',
        titulo: `Medimos el clima a las ${HORA_6_CORTO_PM}`,
        texto: 'Vemos la temperatura, la humedad, el viento y si llovió durante la tarde.'
      },
      {
        etiqueta: 'Paso 2',
        titulo: 'Calculamos cuánto enfriará durante la noche',
        texto: 'Comparamos la tarde de hoy con más de cien años de datos del clima en Huancayo.'
      },
      {
        etiqueta: 'Paso 3',
        titulo: 'Te avisamos con un semáforo y qué hacer',
        texto: `Te mostramos el nivel de riesgo para las ${HORA_530_AM} y las acciones para cuidar tu chacra.`
      }
    ],
    confiableTitulo: 'Qué tan confiable es',
    confiableMargen: `Margen típico de error: ±${formatearConUnidad(0.9, '°C', 1)}`,
    confiableLimites: `Funciona mejor entre 3,150 y 3,450${NBSP}msnm. No reemplaza tu observación del campo.`,
    detallesTecnicosTitulo: 'Detalles técnicos',
    detallesTecnicosModelo: 'Modelo híbrido en dos etapas (Ridge + Random Forest)',
    detallesTecnicosCalibracion: 'Calibrado con datos históricos del Observatorio de Huancayo (IGP 1922–2025, entrenamiento 2021–2025).',
    glosarioTitulo: 'Palabras del campo',
    factoresTitulo: 'Variables del modelo',
    colDato: 'Variable',
    colUnidad: 'Unidad',
    colPorque: `Qué mide a las ${HORA_6_PM}`,
    colEfecto: 'Efecto en el enfriamiento',
    factores: [
      {
        nombre: 'Temperatura del aire (TT 18h)',
        unidad: '°C',
        porque: `Temperatura medida al atardecer (${HORA_6_PM}).`,
        efecto: `Si está debajo de ${formatearConUnidad(10.0, '°C', 1)}, el enfriamiento nocturno suele acercarse a ${formatearConUnidad(0.0, '°C', 1)}.`
      },
      {
        nombre: 'Humedad relativa (HR 18h)',
        unidad: '%',
        porque: `Vapor de agua presente en el aire a las ${HORA_6_PM}.`,
        efecto: `Menor a 50${NBSP}%: menor efecto invernadero y caída térmica más rápida.`
      },
      {
        nombre: 'Presión atmosférica (PP 18h)',
        unidad: 'hPa',
        porque: `Presión en superficie (~688${NBSP}hPa en Huancayo).`,
        efecto: 'Valores altos suelen acompañar cielos despejados.'
      },
      {
        nombre: 'Velocidad del viento (FF 18h)',
        unidad: 'm/s',
        porque: 'Mezcla del aire cerca del suelo.',
        efecto: `Calma (< ${formatearConUnidad(1.5, 'm/s', 1)}): favorece inversión térmica en el fondo del valle.`
      },
      {
        nombre: 'Mínima de hoy (Tmin 06h)',
        unidad: '°C',
        porque: 'Temperatura mínima registrada en la madrugada previa.',
        efecto: 'Indica cuánto calor retuvo el terreno.'
      },
      {
        nombre: 'Lluvia de la tarde (RR Tarde)',
        unidad: 'mm',
        porque: `Precipitación acumulada entre ${formatearRangoHoras(HORA_12_PM, HORA_6_PM)}.`,
        efecto: 'La humedad del suelo atenúa el descenso térmico nocturno.'
      }
    ],
    coloresTitulo: 'Qué significa cada color de alerta',
    coloresResumen: {
      SEVERE: 'Frío fuerte que congela el agua dentro de las hojas.',
      PREVENTIVE: 'Peligro de escarcha en partes bajas y chacras hundidas.',
      SAFE: 'Noche templada sin peligro de helada para los cultivos.'
    },
    lugaresTitulo: 'Lugares donde funciona esta alerta',
    lugaresDesc: 'Calibrada para el corredor agrícola del Valle del Mantaro entre 3,150 y 3,450 msnm:'
  },

  modoTecnico: {
    titulo: 'Modo técnico',
    subtitulo: 'Diagnóstico técnico de QASA WILLAY (BD, IA, EMA), casos de demostración, ingreso manual de 3 etapas y registros históricos IGP Huancayo (3,314 msnm).',
    estadoTitulo: 'Estado técnico del sistema',
    errorEstado: 'No pudimos verificar el estado del backend y del servicio ML.',
    ejemplosTitulo: 'Probar con casos de ejemplo',
    ejemplosNota: 'No se guardan en el historial real',
    simularEnHoy: 'Simular en Hoy',
    formTitulo: 'Ingresar datos manualmente (modo técnico)',
    formSubtitulo: 'Formulario completo en 3 etapas cronológicas para el modelo dual (Ridge + Random Forest).',
    restablecer: 'Restablecer formulario',
    ejecutarModelo: 'Ejecutar modelo ML',
    historicoTitulo: 'Registros meteorológicos históricos EMA - IGP Huancayo',
    historicoSubtitulo: 'Carga cualquier registro en el formulario manual para simular la predicción del modelo.',
    historialTecnicoTitulo: 'Historial técnico de predicciones y exportación CSV',
    historialTecnicoSubtitulo: 'Registro completo con ID, corte vespertino, fecha diana, TT 18h, HR 18h, Base Ridge y Residual RF.'
  }
};
