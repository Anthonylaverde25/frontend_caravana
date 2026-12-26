import type { EntryOrderStatus, SexComposition, TroopCondition, ArrivalFindingCode, EntryOrderIncidentType } from '@/core/entry-orders/domain/entities/EntryOrder';

export type * from '@/core/entry-orders/domain/entities/EntryOrder';
export type * from '@/core/entry-orders/domain/entities/EntryOrderPayloads';
export type { DteHeaderError, DteRowError } from '@/core/entry-orders/domain/errors/EntryOrderErrors';
/** For what is still sent from its own hook; a DTE and its reception answer an `EntryOrderRejectedError`. */
export { entryOrderApiError, entryOrderErrorMessage } from '@/core/entry-orders/infrastructure/entryOrderRefusal';

export const ENTRY_ORDER_STATUS_LABELS: Record<EntryOrderStatus, string> = {
  DRAFT: 'Borrador',
  AWAITING_DTE: 'En espera de DTE',
  IN_TRANSIT: 'En tránsito',
  RECEIVED: 'Recibida · por identificar',
  COMPLETED: 'Completa',
  CLOSED_INCOMPLETE: 'Cerrada incompleta',
  CANCELLED: 'Anulada'
};

export const SEX_COMPOSITION_LABELS: Record<SexComposition, string> = {
  MALE: 'Machos',
  FEMALE: 'Hembras',
  MIXED: 'Ambos'
};

export const TROOP_CONDITION_LABELS: Record<TroopCondition, string> = {
  REGULAR: 'Regular',
  GOOD: 'Bueno',
  VERY_GOOD: 'Muy bueno',
  EXCELLENT: 'Excelente'
};

/** What the chute saw on an animal as it came off the truck, in words. */
export const ARRIVAL_FINDINGS: { code: ArrivalFindingCode; label: string; short: string }[] = [
  { code: 'EYE', label: 'Ojo', short: 'Ojo' },
  { code: 'EAR', label: 'Oreja', short: 'Oreja' },
  { code: 'LIMB', label: 'Aplomo (renguera o golpe en patas)', short: 'Aplomo' }
];

export const ENTRY_ORDER_INCIDENT_LABELS: Record<EntryOrderIncidentType, string> = {
  EXCESS_HEAD: 'Cabezas de más',
  EXCESS_MALES: 'Machos de más',
  EXCESS_FEMALES: 'Hembras de más',
  EXCESS_CATEGORY: 'Categoría de más',
  EXCESS_BREED: 'Raza de más',
  MISSING_HEAD: 'Cabezas que no llegarán',
  MISSING_DTE: 'Cabezas sin DTE',
  ARRIVAL_EXCESS: 'Cabezas de más en la llegada',
  BREED_MISMATCH: 'Raza distinta a la comprada',
  HEAD_WRITTEN_OFF: 'Cabezas dadas de baja sin caravana'
};
