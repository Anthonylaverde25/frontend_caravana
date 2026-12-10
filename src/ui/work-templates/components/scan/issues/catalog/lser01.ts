import type { IssueGuide } from '../types';

/** LSER-01 · Inicio de una orden de servicio planificada (Potreros 2.8). */
export const LSER01_GUIDES: Record<string, IssueGuide> = {
  ORDER_NOT_FOUND: {
    category: 'order',
    title: 'Orden inexistente',
    solution: 'Elegí en el encabezado la orden planificada de la planilla (su código y su ID van impresos arriba).'
  },
  ORDER_NOT_PLANNED: {
    category: 'order',
    title: 'La orden ya no está planificada',
    solution: 'La orden ya se inició o se canceló: la planilla sólo inicia órdenes planificadas. Revisá la orden en Servicios.'
  },
  ORDER_NOT_NATURAL: {
    category: 'order',
    title: 'La orden es de inseminación',
    solution: 'La LSER-01 es para monta natural. Elegí una orden de monta natural planificada.'
  },
  PLACE_NEEDS_DECISION: {
    category: 'destination',
    title: 'El potrero pide una decisión',
    solution: 'Hay otro lote, machos enteros o una cuarentena donde salen los toros. Iniciá la orden desde su pantalla («Iniciar») y elegí qué hacer con cada grupo.'
  },
  BATCH_NOT_IN_ORDER: {
    category: 'destination',
    title: 'Lote que no es de la orden',
    solution: 'El ID de lote anotado en la fila no es de un lote de la orden. Elegí el lote correcto en la columna «Lote».'
  },
  NOT_IN_ORDER_BATCH: {
    category: 'destination',
    title: 'Vientre fuera de los lotes de la orden',
    solution: 'La hembra no está en ningún lote de la orden. Transferila a uno de ellos o borrá la fila.'
  },
  NO_BULLS: {
    category: 'sheet',
    title: 'Planilla sin toros',
    solution: 'Anotá en el encabezado las caravanas de los toros que salieron (las no tachadas y las escritas a mano).'
  },
  BULL_DUPLICATED: {
    category: 'sheet',
    title: 'Toro repetido',
    solution: 'El mismo toro figura dos veces en el recuadro: quitá uno.'
  },
  DUPLICATED_IN_SHEET: {
    category: 'sheet',
    title: 'Caravana repetida',
    solution: 'La caravana figura en dos filas: borrá una o corregí la caravana.'
  },
  NOT_FOUND: {
    category: 'animal',
    title: 'Caravana inexistente',
    solution: 'Compará la caravana con la foto y corregila, o borrá la fila.'
  },
  NOT_BREEDING_CATEGORY: {
    category: 'animal',
    title: 'Categoría que no entra a servicio',
    solution: 'La caravana es de una cría o una categoría no reproductiva: borrá la fila.'
  },
  BULL_NOT_FOUND: {
    category: 'animal',
    title: 'Toro inexistente',
    solution: 'Compará la caravana del toro con la foto y corregila en el encabezado.'
  },
  BULL_NOT_MALE: {
    category: 'animal',
    title: 'La caravana del toro no es de un macho',
    solution: 'Revisá la caravana del toro en el recuadro de toros: probablemente es otra.'
  },
  BULL_NOT_FIT: {
    category: 'outcome',
    title: 'Toro no habilitado',
    solution: 'El toro está excluido de reproducción por el ganadero (habilitalo desde /herd) o bloqueado por un dictamen veterinario (rechazo sanitario o tratamiento). Elegí otro toro.'
  },
  IN_ACTIVE_ORDER: {
    category: 'order',
    title: 'Toro en otra orden de servicio',
    solution: 'El toro ya está en otro servicio en curso. Retiralo de ese servicio o quitalo de la planilla.'
  },
  EXTERNAL_BATCH: {
    category: 'destination',
    title: 'Toro en un lote externo',
    solution: 'El toro está en un lote externo. Ingresalo a un lote propio antes de iniciar el servicio.'
  },
  NOT_FEMALE: {
    category: 'animal',
    title: 'La caravana no es de una hembra',
    solution: 'Revisá la caravana: la tabla lleva sólo vientres; los toros van en el recuadro del encabezado.'
  },
  PREGNANT: {
    category: 'outcome',
    title: 'Hembra preñada',
    solution: 'La hembra tiene una preñez activa: no entra al servicio. Borrá la fila o revisá la caravana.'
  },
  NO_FEMALES: {
    category: 'sheet',
    title: 'Hoja sin hembras',
    solution: 'La planilla no tiene hembras cargadas. Revisá la hoja o agregá las filas.'
  }
};
