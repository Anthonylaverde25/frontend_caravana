import type {
  CloseServiceOrderDiagnosisPayload,
  DiagnosisFemale,
  FemaleReproductiveVerdict,
  ServiceClosureBullAction,
  ServiceClosureRemainingFemalesAction,
  UnplannedExposureSummary,
} from '@/features/gestation/hooks/useServiceOrders';
import { DiagnosisEntryState, entryOf, isPendingOn, toPayload } from '@/core/service-orders/domain/rules/diagnosisEntry';

export type CloseStep = 'confirm' | 'bulls' | 'breeding';

/** Order-level decisions of the closing (confirmation and bulls). */
export interface ClosingDecisions {
  closingDate: string;
  observations: string;
  /** Served batch id → batch its final empties leave to; a batch not listed keeps them. */
  emptiesTargets: Record<number, number>;
  bullAction: ServiceClosureBullAction | null;
  bullDestinationBatchId: number | null;
  scheduledMovementDate: string;
  remainingAction: ServiceClosureRemainingFemalesAction | null;
  remainingTargetBatchId: number | null;
  completedByEmployeeId: number | null;
}

/** The final empties still in one served batch: each batch decides where its own go. */
export interface EmptiesGroup {
  batchId: number;
  batchName: string;
  femaleIds: number[];
}

export interface ProjectedClosing {
  /** Pregnant and empty among the females chosen for the service: what the rate is made of. */
  pregnant: number;
  empty: number;
  notDiagnosed: number;
  /** Their verdict counts in another order they were also in. */
  inOtherOrder: number;
  exited: number;
  stillPending: number;
  /** The females left with the bulls without planning it; null when everybody entered the same way. */
  unplanned: UnplannedExposureSummary | null;
  rate: number | null;
  /** Empty or without diagnosis, still in the service batch after the closing. */
  nonPregnantInServiceBatch: number;
  emptiesInServiceBatch: number;
  /** The same empties, per served batch they are in. */
  emptiesByBatch: EmptiesGroup[];
  /** Ids of the non-pregnant females still in a served batch. */
  nonPregnantIds: number[];
  statedThisRound: number;
}

/** Verdict each female would have once the round on screen is saved. */
function projectedVerdict(female: DiagnosisFemale, state: DiagnosisEntryState, closingDate: string): FemaleReproductiveVerdict {
  const stated = entryOf(state, female.female_caravan_id).result;
  if (stated !== 'UNCHECKED') return stated;
  if (female.reproductive_status === 'EXITED') return 'EXITED';
  return isPendingOn(female, closingDate) ? 'UNCHECKED' : female.reproductive_status;
}

export function projectClosing(
  females: DiagnosisFemale[],
  state: DiagnosisEntryState,
  closingDate: string,
  serviceBatchIds: number[],
  /** Pregnant since before this service, as the user said: out of its figures. */
  pregnantBefore: number[] = []
): ProjectedClosing {
  const projection: ProjectedClosing = {
    pregnant: 0,
    empty: 0,
    notDiagnosed: 0,
    inOtherOrder: 0,
    exited: 0,
    stillPending: 0,
    unplanned: null,
    rate: null,
    nonPregnantInServiceBatch: 0,
    emptiesInServiceBatch: 0,
    emptiesByBatch: [],
    nonPregnantIds: [],
    statedThisRound: 0,
  };
  const groups = new Map<number, EmptiesGroup>();
  const before = new Set(pregnantBefore);
  const unplannedTotal = females.filter((female) => female.entry_kind === 'UNPLANNED').length;
  // Nobody chosen: the whole order is an unplanned exposure and its rate is the only one there is.
  const apart = unplannedTotal > 0 && unplannedTotal < females.length;
  const unplanned: UnplannedExposureSummary = { total: unplannedTotal, pregnant: 0, empty: 0, pending: 0, other: 0 };

  females.forEach((female) => {
    const value = entryOf(state, female.female_caravan_id);
    if (value.result !== 'UNCHECKED') projection.statedThisRound++;

    const verdict = projectedVerdict(female, state, closingDate);
    const leavesNow = value.result === 'EMPTY' && value.empty_destination_batch_id !== null;
    const inServiceBatch = female.current_batch_id !== null && serviceBatchIds.includes(female.current_batch_id) && !leavesNow;

    const figures = apart && female.entry_kind === 'UNPLANNED' ? unplanned : projection;

    if (figures === unplanned && (before.has(female.female_caravan_id) || verdict === 'NOT_DIAGNOSED' || verdict === 'EXITED')) unplanned.other++;

    if (figures === unplanned && verdict === 'UNCHECKED') unplanned.pending++;

    switch (verdict) {
      case 'PREGNANT':
        if (!before.has(female.female_caravan_id)) figures.pregnant++;
        else projection.inOtherOrder++;

        break;
      case 'EMPTY':
        figures.empty++;

        if (inServiceBatch && female.current_batch_id !== null) {
          projection.emptiesInServiceBatch++;
          projection.nonPregnantInServiceBatch++;
          projection.nonPregnantIds.push(female.female_caravan_id);
          const group = groups.get(female.current_batch_id) ?? {
            batchId: female.current_batch_id,
            batchName: female.current_batch_name ?? `Lote #${female.current_batch_id}`,
            femaleIds: [],
          };
          group.femaleIds.push(female.female_caravan_id);
          groups.set(female.current_batch_id, group);
        }
        break;
      case 'NOT_DIAGNOSED':
        if (female.other_order) projection.inOtherOrder++;
        else projection.notDiagnosed++;

        if (inServiceBatch) {
          projection.nonPregnantInServiceBatch++;
          projection.nonPregnantIds.push(female.female_caravan_id);
        }
        break;
      case 'EXITED':
        projection.exited++;
        break;
      default:
        projection.stillPending++;
    }
  });

  projection.emptiesByBatch = [...groups.values()];
  projection.unplanned = apart ? unplanned : null;
  const denominator = projection.pregnant + projection.empty;
  projection.rate = denominator > 0 ? Math.round((projection.pregnant * 10000) / denominator) / 100 : null;

  return projection;
}

/**
 * Why the decisions of the closing cannot be sent yet, or null. Validated on click.
 */
export function decisionsProblem(
  decisions: ClosingDecisions,
  needsBullDecision: boolean,
  projection: ProjectedClosing
): string | null {
  if (!needsBullDecision) return null;
  if (!decisions.bullAction) return 'Indicá qué pasa con los toros.';
  if (decisions.bullAction !== 'STAY' && !decisions.bullDestinationBatchId) return 'Elegí el lote de destino de los toros.';
  if (decisions.bullAction === 'SCHEDULE' && decisions.scheduledMovementDate < decisions.closingDate) {
    return 'La fecha programada no puede ser anterior al cierre.';
  }
  if (decisions.bullAction !== 'MOVE_NOW' && projection.nonPregnantInServiceBatch > 0) {
    if (!decisions.remainingAction) return 'Decidí qué pasa con los vientres no preñados que quedarían con los toros.';
    if (decisions.remainingAction === 'MOVE_OUT' && !decisions.remainingTargetBatchId) return 'Elegí el lote al que salen los vientres no preñados.';
  }
  return null;
}

export function buildClosePayload(
  state: DiagnosisEntryState,
  decisions: ClosingDecisions,
  needsBullDecision: boolean,
  projection: ProjectedClosing
): CloseServiceOrderDiagnosisPayload {
  const { diagnoses, notDiagnosed } = toPayload(state);
  const keepsBulls = needsBullDecision && decisions.bullAction !== 'MOVE_NOW';
  const remainingDecided = keepsBulls && projection.nonPregnantInServiceBatch > 0;

  return {
    closing_date: decisions.closingDate,
    round_date: decisions.closingDate,
    observations: decisions.observations.trim() || null,
    diagnoses,
    not_diagnosed: notDiagnosed,
    empties_targets: keepsBulls
      ? []
      : projection.emptiesByBatch
          .filter((group) => decisions.emptiesTargets[group.batchId] != null)
          .map((group) => ({ batch_id: group.batchId, target_batch_id: decisions.emptiesTargets[group.batchId] })),
    bull_action: needsBullDecision ? decisions.bullAction : null,
    bull_destination_batch_id: needsBullDecision && decisions.bullAction !== 'STAY' ? decisions.bullDestinationBatchId : null,
    scheduled_movement_date: needsBullDecision && decisions.bullAction === 'SCHEDULE' ? decisions.scheduledMovementDate : null,
    remaining_females_action: remainingDecided ? decisions.remainingAction : null,
    remaining_females_target_batch_id:
      remainingDecided && decisions.remainingAction === 'MOVE_OUT' ? decisions.remainingTargetBatchId : null,
    completed_by_employee_id: decisions.completedByEmployeeId,
  };
}
