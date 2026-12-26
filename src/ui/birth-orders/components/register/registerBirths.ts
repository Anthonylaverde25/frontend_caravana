import type { BirthRollFemale, RegisterBirthsHeader } from '@/core/birth-orders/domain/entities/BirthRoll';

/** Router state of the entry points: where "Registrar partos" was opened from. */
export interface RegisterBirthsEntryState {
  returnTo?: string;
}

/** "Registrar partos" of one batch, over Monitoreo Gestacional. */
export const registerBirthsPath = (batchId: number) => `/gestation/list/${batchId}/register-births`;

export const emptyRegisterHeader = (defaultEmployeeId: number | null = null): RegisterBirthsHeader => ({
  employeeId: null,
  completedByEmployeeId: defaultEmployeeId,
  observations: ''
});

export type BirthSheetFilter = 'pending' | 'stated' | 'all';
export type BirthStageFilter = 'ALL' | 'head' | 'body' | 'tail';

export const BIRTH_SHEET_FILTERS: BirthSheetFilter[] = ['pending', 'stated', 'all'];

export const BIRTH_SHEET_FILTER_LABELS: Record<BirthSheetFilter, string> = {
  pending: 'Sin resultado',
  stated: 'Con resultado',
  all: 'Todos'
};

export const BIRTH_STAGE_FILTER_LABELS: Record<BirthStageFilter, string> = {
  ALL: 'Todos los estadios',
  head: 'Cabeza',
  body: 'Cuerpo',
  tail: 'Cola'
};

export interface BirthSheetQuery {
  search: string;
  filter: BirthSheetFilter;
  stage: BirthStageFilter;
}

/** `stated`: the row declares something (an outcome). */
export function matchesSheetQuery(female: BirthRollFemale, query: BirthSheetQuery, stated: boolean): boolean {
  const term = query.search.trim().toLowerCase();

  return (
    (term === '' || female.identification.toLowerCase().includes(term)) &&
    (query.stage === 'ALL' || female.stage === query.stage) &&
    (query.filter === 'all' || (query.filter === 'stated') === stated)
  );
}
