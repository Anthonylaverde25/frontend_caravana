import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ServiceIncident } from './useServiceIncidents';
import axiosInstance from '@/utils/axios';
import type { BreedingStepPayload, BreedingStepResult } from '@/core/batches/domain/breedingStep';
import type { PlaceDecisionPayload } from './useServiceStartReview';
import type { ServiceEntryKind } from '@/core/batches/domain/entities/Batch';
import type { OrderNotificationRef, OrderStaffRef } from '@/components/orders/OrderResponsibilityCard';

export interface ServiceOrderHistory {
  id: number;
  from_status: string | null;
  to_status: string;
  action_user_id: number;
  action_user?: { id: number; name: string | null } | null;
  action_reason: string | null;
  action_metadata?: Record<string, unknown> | null;
  created_at: string;
}

/** Why a female stopped being exposed to the bulls of a service. */
export type ServiceExposureExitReason = 'TRANSFERRED_OUT' | 'BULLS_WITHDRAWN' | 'SERVICE_CLOSED' | 'DEATH' | 'SALE';

/**
 * Current verdict of a female for one order. UNCHECKED blocks the closing; NOT_DIAGNOSED is declared
 * with a reason; EXITED means she died or was sold before any verdict.
 */
export type FemaleReproductiveVerdict = 'UNCHECKED' | 'PREGNANT' | 'EMPTY' | 'NOT_DIAGNOSED' | 'EXITED';

/** The ones a person can declare. */
export type DeclarableReason = 'NOT_GATHERED' | 'NOT_FOUND' | 'OTHER';

/** The last two are written by the system: what happened to her is recorded in another order. */
export type NotDiagnosedReason = DeclarableReason | 'CHECKED_IN_OTHER_ORDER' | 'PREGNANT_BEFORE_SERVICE';

/** Her tacto has to be loaded there, was loaded there, or she was pregnant from there. */
export type OtherOrderKind = 'LOAD_THERE' | 'CHECKED_THERE' | 'PREGNANT_BEFORE';

/** Exposure window of a female: from the day she shared the paddock with the bulls until she left. */
export interface ServiceOrderFemaleExposure {
  female_caravan_id: number;
  exposed_from: string | null;
  exposed_until: string | null;
  exit_reason: ServiceExposureExitReason | null;
  /** Entered the batch with the service already running. */
  joined_after_start: boolean;
  entry_kind?: ServiceEntryKind;
  reproductive_status?: FemaleReproductiveVerdict;
  diagnosed_at?: string | null;
  /** AI only (semen S-B): latest live insemination; null = not inseminated. */
  last_insemination_on?: string | null;
  planned_semen_item_id?: number | null;
  not_inseminated_reason?: NotInseminatedReason | null;
}

/** How the females of an order are served (semen S-B). */
export type ServiceMethod = 'NATURAL' | 'AI';

/** Optional note on why a female of an AI order was never inseminated (IA12). */
export type NotInseminatedReason = 'NOT_PRESENTED' | 'DEVICE_LOST' | 'DISCARDED' | 'OTHER';

/** Where the inseminations of an AI order stand, derived by the backend. */
export interface InseminationSummary {
  females: number;
  inseminated: number;
  not_inseminated: number;
  last_insemination_on: string | null;
  repaso_bulls_active: number;
  had_repaso_bulls: boolean;
}

/**
 * Where the pregnancy diagnosis of the order stands, computed by the backend from the verdict of
 * every female. A provisional empty (scanned while still with the bulls) counts as pending.
 */
/** Females left with the bulls without planning it: told apart, out of the rate of the order. */
export interface UnplannedExposureSummary {
  total: number;
  pregnant: number;
  empty: number;
  pending: number;
  /** No diagnosis here: checked in another order, not gathered, or she left. */
  other: number;
}

export interface ServiceOrderDiagnosisSummary {
  total: number;
  unchecked: number;
  pregnant: number;
  empty: number;
  provisional_empty: number;
  not_diagnosed: number;
  exited: number;
  evaluated: number;
  pending: number;
  pending_female_ids: number[];
  provisional_empty_female_ids: number[];
  /** Pregnant over pregnant + final empty of the females chosen for the service; null while none is final. */
  partial_rate: number | null;
  /** What the rate is made of. */
  rated_pregnant: number;
  rated_empty: number;
  /** Null when everybody entered the same way. */
  unplanned: UnplannedExposureSummary | null;
  /** Final empties scanned before an early pregnancy is detectable: re-check suggested, never holding the closing. */
  empty_to_confirm?: number;
  empty_to_confirm_female_ids?: number[];
  /** Of them, those whose day to scan again has come. */
  empty_to_confirm_ready?: number;
  /** AI without repaso: females never inseminated, out of the total and of the rate. */
  not_inseminated?: number;
}

/**
 * A service is an order over an operational Cría batch (batch_id): the batch keeps its animals,
 * the order keeps the policies, the exposure of every female and the trace of the campaign.
 */
/** A batch served by the order, from the day it joined to the day it left (Potreros P17). */
export interface ServiceOrderServedBatch {
  batch_id: number;
  batch_name: string | null;
  served_from: string | null;
  served_until: string | null;
  joined_after_start: boolean;
  entry_kind?: ServiceEntryKind;
  /** What the order said of the heifers it took from this Recría batch; null when nothing was asked. */
  heifer_destination?: 'REPLACEMENT' | 'UNDECIDED' | null;
  exit_reason: string | null;
}

export interface ServiceOrder {
  id: number;
  company_id: number;
  /** The served batches' names joined with « + » (Potreros P17). */
  batch_name?: string | null;
  /** The batches the bulls serve, with their dates (Potreros P17). */
  batches?: ServiceOrderServedBatch[];
  /** Registered from a crossing nobody planned (Potreros P13/P16). */
  is_unplanned?: boolean;
  /** Its last females left and the bulls stayed: service ended, bulls still there until a withdrawal or a new order. */
  bulls_left_alone?: { paddock_id: number | null; paddock_name: string | null; ended_on: string } | null;
  code: string;
  status: string;
  /** Issued in the system, or registered after the service ended in the field. */
  kind?: 'ISSUED' | 'REGISTERED';
  requested_by_user_id: number | null;
  assignee?: OrderStaffRef | null;
  completed_by?: OrderStaffRef | null;
  last_notified?: OrderNotificationRef | null;
  can_share_whatsapp?: boolean;
  reviewed_by_user_id: number | null;
  approved_by_user_id: number | null;
  reviewed_at: string | null;
  approved_at: string | null;
  executed_at: string | null;
  planned_start_date: string;
  planned_end_date?: string | null;
  actual_start_date: string | null;
  actual_end_date: string | null;
  /** Day the pregnancy diagnosis was closed (status SUCCESS). */
  diagnosis_completed_at?: string | null;
  /** Bull withdrawal + 45 days: from then a pregnancy is reliably detected. Informative only. */
  suggested_diagnosis_date?: string | null;
  /** The order this one continues (the bulls stayed with the empty females). */
  parent_service_order_id?: number | null;
  diagnosis_summary?: ServiceOrderDiagnosisSummary;
  /** Females still without a final verdict if the order were closed today. */
  pending_if_closed_today?: number;
  observations: string | null;
  rejection_reason: string | null;
  male_caravan_ids: number[];
  active_male_caravan_ids?: number[];
  all_male_caravan_ids?: number[];
  female_caravan_ids: number[];
  female_exposures?: ServiceOrderFemaleExposure[];
  target_bull_ratio?: number | null;
  final_pregnancy_rate?: number | null;
  male_details?: {
    male_caravan_id: number;
    status: 'ACTIVE' | 'RETIRED_INJURED' | 'RETIRED_SANITARY' | 'REPLACED' | 'COMPLETED' | 'SOLD' | string;
    joined_at?: string | null;
    retired_at?: string | null;
    scrotal_circumference?: number | null;
    service_capacity?: string | null;
  }[];
  bull_replacements?: unknown[];
  service_type: 'single' | 'rotation' | 'multi';
  service_method?: ServiceMethod;
  insemination_summary?: InseminationSummary | null;
  is_controlled_service: boolean;
  female_sire_assignments: { female_caravan_id: number; assigned_male_caravan_id: number }[];
  history: ServiceOrderHistory[];
  created_at: string;
}

/**
 * Hook to fetch all service orders of the current tenant company.
 */
export function useServiceOrders({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery<ServiceOrder[]>({
    queryKey: ['service-orders'],
    queryFn: async () => {
      const response = await axiosInstance.get('/service-orders');
      return response.data;
    },
    enabled
  });
}

/**
 * Service history of a batch: every service it went through, newest first.
 */
export function useBatchServiceOrders(batchId: number | null | undefined) {
  return useQuery<ServiceOrder[]>({
    queryKey: ['service-orders', 'batch', batchId],
    queryFn: async () => {
      const response = await axiosInstance.get(`/batches/${batchId}/service-orders`);
      return response.data;
    },
    enabled: Boolean(batchId),
  });
}

/**
 * Hook to approve an order (DRAFT -> APPROVED or REJECTED).
 */
export function useApproveServiceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, approve, reason }: { id: number; approve: boolean; reason?: string }) => {
      const response = await axiosInstance.post(`/service-orders/${id}/approve`, { approve, reason });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
    }
  });
}

/**
 * Withdraws the whole torada before the diagnosis: the order waits for it (BULLS_WITHDRAWN).
 */
export function useCloseServiceOrderWithBullWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      withdrawalDate,
      observations,
      defaultDestinationBatchId,
      bullDestinations,
      completedByEmployeeId,
      femalesAfterService,
      femalesPaddockId,
      placeDecisions,
    }: {
      id: number;
      withdrawalDate: string;
      observations?: string;
      defaultDestinationBatchId?: number | null;
      bullDestinations?: { male_caravan_id: number; destination_batch_id: number }[];
      completedByEmployeeId?: number | null;
      /** In a juntada: whether its females leave the paddock or stay with the other order's bulls. */
      femalesAfterService?: 'MOVE_OUT' | 'STAY_WITH_BULLS' | null;
      femalesPaddockId?: number | null;
      /** How they stay with the bulls of the paddock they leave to. */
      placeDecisions?: PlaceDecisionPayload[];
    }) => {
      const response = await axiosInstance.post(`/service-orders/${id}/close-service`, {
        withdrawal_date: withdrawalDate,
        observations,
        default_destination_batch_id: defaultDestinationBatchId,
        bull_destinations: bullDestinations,
        completed_by_employee_id: completedByEmployeeId ?? null,
        females_after_service: femalesAfterService ?? null,
        females_paddock_id: femalesPaddockId ?? null,
        place_decisions: placeDecisions ?? [],
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
      // The juntada and the females that left change the paddocks.
      queryClient.invalidateQueries({ queryKey: ['paddocks'] });
    },
  });
}

/**
 * Hook to update service order status dynamically via PATCH toggle.
 */
export function useUpdateServiceOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await axiosInstance.patch(`/service-orders/${id}/status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
    }
  });
}

/**
 * "Anular orden": a started order loaded by mistake is undone as if it never happened; its bulls
 * get their trip back (breeding.services.void).
 */
export function useVoidServiceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const response = await axiosInstance.post(`/service-orders/${id}/void`, { reason });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
    }
  });
}

/**
 * Hook to record gestation diagnosis for a caravan.
 */
export function useRegisterGestationDiagnosis() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      caravanId,
      serviceOrderId,
      isPregnant,
      gestationStage,
      gestationMonths,
      diagnosisDate
    }: {
      caravanId: number;
      serviceOrderId: number;
      isPregnant: boolean;
      gestationStage?: string | null;
      gestationMonths?: number | null;
      diagnosisDate: string;
    }) => {
      const response = await axiosInstance.post(`/caravans/${caravanId}/gestation-diagnosis`, {
        service_order_id: serviceOrderId,
        is_pregnant: isPregnant,
        gestation_stage: gestationStage,
        gestation_months: gestationMonths,
        diagnosis_date: diagnosisDate
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    }
  });
}

/**
 * Hook to record bulk gestation diagnosis for multiple caravans.
 */
export function useBulkRegisterGestationDiagnosis() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (diagnoses: {
      caravan_id: number;
      service_order_id: number;
      is_pregnant: boolean;
      gestation_stage?: string | null;
      gestation_months?: number | null;
      diagnosis_date: string;
      empty_destination_batch_id?: number | null;
    }[]) => {
      const response = await axiosInstance.post('/caravans/bulk-gestation-diagnosis', {
        diagnoses
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    }
  });
}

/**
 * Hook to create a new service order.
 */
export function useCreateServiceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      batch_id: number;
      code: string;
      planned_start_date: string;
      observations: string | null;
      male_caravan_ids: number[];
      female_caravan_ids: number[];
      service_type?: 'single' | 'rotation' | 'multi';
      is_controlled_service?: boolean;
      female_sire_assignments?: { female_caravan_id: number; assigned_male_caravan_id: number }[];
      employee_id?: number | null;
    }) => {
      const response = await axiosInstance.post('/service-orders', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
    }
  });
}

/** One diagnosis day of an order, with what was loaded in it. */
export interface DiagnosisRound {
  id: number;
  number: number;
  round_date: string;
  diagnosed: number;
  pregnant: number;
  empty: number;
  not_diagnosed: number;
  rechecks: number;
}

export interface DiagnosisSireCandidate {
  type?: 'caravan' | 'semen_sire';
  id: number | null;
  semen_sire_id?: number | null;
  identification: string;
}

export interface SuggestedSire {
  type: 'caravan' | 'semen_sire';
  id: number | null;
  semen_sire_id: number | null;
  label: string;
  reason: 'insemination_date' | 'repaso_date';
  inseminated_on: string | null;
  estimated_conception_date: string;
}

export interface DiagnosisFemale {
  female_caravan_id: number;
  identification: string;
  current_batch_id: number | null;
  current_batch_name: string | null;
  /** The served batch she was with the bulls in (V14). */
  exposed_batch_id?: number | null;
  exposed_batch_name?: string | null;
  entry_kind?: ServiceEntryKind;
  reproductive_status: FemaleReproductiveVerdict;
  diagnosed_at: string | null;
  exposed_from: string | null;
  exposed_until: string | null;
  exit_reason: ServiceExposureExitReason | null;
  gestation_id: number | null;
  gestation_stage: 'head' | 'body' | 'tail' | null;
  gestation_months: number | null;
  not_diagnosed_reason: NotDiagnosedReason | null;
  not_diagnosed_notes: string | null;
  assigned_male_caravan_id: number | null;
  /** Bulls or semen sires that served her: her candidate sires. */
  sire_candidates?: DiagnosisSireCandidate[];
  /** Confirmed at the chute only when the order had a single sire all along; else settled on the calf. */
  confirmed_sire_id?: number | null;
  confirmed_semen_sire_id?: number | null;
  confirmed_sire_label?: string | null;
  suggested_sire?: SuggestedSire | null;
  /** The other order her tacto is a matter of: she was with the bulls of both. */
  other_order?: { id: number; code: string; kind: OtherOrderKind } | null;
  /** The verdict before the current one (or the last one, when she was reopened as pending). */
  previous_diagnosis: { verdict: FemaleReproductiveVerdict; round_number: number | null; round_date: string | null } | null;
  diagnoses_count: number;
  /** Empty scanned while still exposed to the bulls. */
  is_provisional_empty: boolean;
  is_final_if_closed_today: boolean;
  /** AI (semen S-B): latest live insemination. */
  last_insemination_on?: string | null;
  not_inseminated_reason?: NotInseminatedReason | null;
  /** AI without repaso: never inseminated, so neither scanned nor counted (IA12). */
  is_not_inseminated?: boolean;
  /** AI without repaso: an empty scanned on or after this day is final (IA11). */
  empty_final_after?: string | null;
  /** Her last day with the bull (or straw) + the detection delay: an empty is trusted from then. */
  empty_confirm_from?: string | null;
  /** A final empty scanned before that day: it may be an early pregnancy, to scan again. */
  is_empty_to_confirm?: boolean;
}

/** The incidents of an order read as the service incidents of Potreros (with their actions). */
export type ServiceOrderIncident = ServiceIncident;

/** Tacto of one group of cows, by their rest after calving. */
export interface PostpartumRestGroup {
  cows: number;
  /** Pregnant + final empty: the base of the rate. */
  diagnosed: number;
  pregnant: number;
  empty: number;
  pending: number;
  pregnancy_rate: number | null;
}

/**
 * Cows that entered the service with their rest after calving against the ones that did not. A
 * reading of the tacto, derived on every request: the batch is not split.
 */
export interface PostpartumRestOutcome {
  rest_days: number;
  service_start: string;
  rested: PostpartumRestGroup & { female_ids: number[] };
  not_rested: PostpartumRestGroup & {
    females: { caravan_id: number; identification: string; last_calving_date: string; days_since_calving: number; missing_rest_days: number }[];
  };
  /** Heifers and females with no calving on record: out of the comparison. */
  without_previous_calving: number;
  small_sample: boolean;
}

export interface ServiceOrderDiagnosis {
  order_id: number;
  status: string;
  suggested_diagnosis_date: string | null;
  /** The only bull the order ever had (no AI): the sire is confirmed on the pregnant verdict. */
  sole_bull_id: number | null;
  summary: ServiceOrderDiagnosisSummary;
  pending_if_closed_today: number;
  rounds: DiagnosisRound[];
  females: DiagnosisFemale[];
  incidents: ServiceOrderIncident[];
  /** The tacto per served batch, with its pregnancy rate (V14). */
  by_batch?: DiagnosisBatchSummary[];
  /** Null when every cow entered with her rest completed. */
  postpartum_rest?: PostpartumRestOutcome | null;
}

/** The tacto of one served batch and how it entered: pregnancy rate over its diagnosed females. */
export interface DiagnosisBatchSummary {
  batch_id: number | null;
  batch_name: string | null;
  entry_kind: ServiceEntryKind;
  females: number;
  pregnant: number;
  empty: number;
  provisional_empty: number;
  unchecked: number;
  not_diagnosed: number;
  /** Of the not diagnosed, the ones whose verdict counts in another order. */
  in_other_order: number;
  exited: number;
  pregnancy_rate: number | null;
}

/**
 * Every batch the order serves or served (Potreros P17), the one it started from first: a female
 * in any of them is «in the service batch».
 */
export function servedBatchIds(order: Pick<ServiceOrder, 'batches'>): number[] {
  return [...new Set((order.batches ?? []).map((b) => b.batch_id))];
}

/**
 * The served batches still with the bulls: a batch that left the paddock stopped being served
 * (the backend's servedBatchIdsOf). Its females are no longer "with the bulls" at the closing.
 */
export function batchesWithBullsIds(order: Pick<ServiceOrder, 'batches'>): number[] {
  return [...new Set((order.batches ?? []).filter((b) => b.exit_reason !== 'LEFT_PADDOCK').map((b) => b.batch_id))];
}

/** The batch the order was started from: the first of its served batches. */
export function firstServedBatchId(order: Pick<ServiceOrder, 'batches'> | null | undefined): number | null {
  return order?.batches?.[0]?.batch_id ?? null;
}

/** Whether the order serves or served the batch (any of its served batches). */
export function servesBatch(order: Pick<ServiceOrder, 'batches'>, batchId: number): boolean {
  return (order.batches ?? []).some((b) => b.batch_id === batchId);
}

/** How a person names the order's batches: «Vientres 1 + Vientres 2». */
export function orderBatchLabel(order: Pick<ServiceOrder, 'batch_name' | 'batches'> | null | undefined): string {
  if (!order) return '—';
  if (order.batch_name) return order.batch_name;
  const names = [...new Set((order.batches ?? []).map((b) => b.batch_name ?? `Lote #${b.batch_id}`))];
  return names.length > 0 ? names.join(' + ') : '—';
}

/**
 * Query keys of one order hang from ['service-orders']: every mutation that touches orders
 * already invalidates that key, so the detail and the diagnosis of an order (the tacto screen,
 * the drawer) refresh with it — a bull withdrawal, a replaced bull, a closing.
 */
export const serviceOrderKeys = {
  all: ['service-orders'] as const,
  detail: (id: number | null | undefined) => ['service-orders', 'detail', id] as const,
  diagnosis: (id: number | null | undefined) => ['service-orders', 'diagnosis', id] as const,
};

/**
 * Rounds, the verdict of every female (current and previous) and the incidents of an order.
 */
export function useServiceOrderDiagnosis(orderId: number | null | undefined) {
  return useQuery<ServiceOrderDiagnosis>({
    queryKey: serviceOrderKeys.diagnosis(orderId),
    queryFn: async () => {
      const response = await axiosInstance.get(`/service-orders/${orderId}/diagnosis`);
      return response.data;
    },
    enabled: Boolean(orderId),
  });
}

function invalidateServiceOrderQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: serviceOrderKeys.all });
  queryClient.invalidateQueries({ queryKey: ['batches'] });
  queryClient.invalidateQueries({ queryKey: ['caravans'] });
}

export type ServiceClosureBullAction = 'MOVE_NOW' | 'SCHEDULE' | 'STAY';
export type ServiceClosureRemainingFemalesAction = 'MOVE_OUT' | 'CONTINUE_SERVICE';

export interface ScreenDiagnosisPayload {
  caravan_id: number;
  is_pregnant: boolean;
  gestation_stage?: 'head' | 'body' | 'tail' | null;
  gestation_months?: number | null;
  empty_destination_batch_id?: number | null;
}

export interface NotDiagnosedPayload {
  female_caravan_id: number;
  reason: NotDiagnosedReason;
  notes?: string | null;
}

export interface CloseServiceOrderDiagnosisPayload {
  closing_date: string;
  round_date?: string;
  observations?: string | null;
  diagnoses: ScreenDiagnosisPayload[];
  not_diagnosed: NotDiagnosedPayload[];
  /** When the ones that were with other bulls before this service got pregnant. */
  conception_origins?: { female_caravan_id: number; origin: 'BEFORE' | 'IN_SERVICE' }[];
  empties_target_batch_id?: number | null;
  /** One destination per served batch for its final empties; a batch not listed keeps them. */
  empties_targets?: { batch_id: number; target_batch_id: number }[];
  /** How the pregnant ones of each Recría batch become Cría. */
  breeding_steps?: BreedingStepPayload[];
  bull_action?: ServiceClosureBullAction | null;
  bull_destination_batch_id?: number | null;
  scheduled_movement_date?: string | null;
  remaining_females_action?: ServiceClosureRemainingFemalesAction | null;
  remaining_females_target_batch_id?: number | null;
  /** AI (semen S-B): optional note per never inseminated female (IA12). */
  not_inseminated_reasons?: { female_caravan_id: number; reason: NotInseminatedReason | null }[];
  completed_by_employee_id?: number | null;
}

export interface CloseServiceOrderDiagnosisResult {
  message: string;
  order: ServiceOrder;
  continuation_order: { id: number; code: string } | null;
  transfer_order: { id: number; code: string } | null;
  moved_female_ids: number[];
  /** Tacto rows whose months place the conception outside the service (recorded, left as an incident). */
  conception_warnings?: string[];
  breeding_steps?: BreedingStepResult[];
}

/**
 * "Cerrar orden": the missing verdicts, the decision on the bulls and the closing, at once.
 * A 422 with code PENDING_DIAGNOSES carries the pending female ids.
 */
export function useCloseServiceOrderDiagnosis() {
  const queryClient = useQueryClient();
  return useMutation<CloseServiceOrderDiagnosisResult, unknown, { id: number; payload: CloseServiceOrderDiagnosisPayload }>({
    mutationFn: async ({ id, payload }) => {
      const response = await axiosInstance.post(`/service-orders/${id}/close-diagnosis`, payload);
      return response.data;
    },
    onSuccess: () => invalidateServiceOrderQueries(queryClient),
  });
}

/**
 * "Guardar avance": females declared without diagnosis (only once the bulls are gone).
 */
export function useMarkNotDiagnosed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, roundDate, females }: { id: number; roundDate: string; females: NotDiagnosedPayload[] }) => {
      const response = await axiosInstance.post(`/service-orders/${id}/not-diagnosed`, {
        round_date: roundDate,
        females,
      });
      return response.data;
    },
    onSuccess: () => invalidateServiceOrderQueries(queryClient),
  });
}

export function useResolveServiceOrderIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, incidentId, resolution }: { orderId: number; incidentId: number; resolution: string }) => {
      const response = await axiosInstance.post(`/service-orders/${orderId}/incidents/${incidentId}/resolve`, { resolution });
      return response.data;
    },
    onSuccess: () => invalidateServiceOrderQueries(queryClient),
  });
}

/**
 * Hook to fetch a single service order by its ID.
 */
export function useServiceOrder(id: number | undefined | null) {
  return useQuery<ServiceOrder>({
    queryKey: serviceOrderKeys.detail(id),
    queryFn: async () => {
      const response = await axiosInstance.get(`/service-orders/${id}`);
      return response.data;
    },
    enabled: !!id
  });
}

/**
 * Assigns, reassigns, or clears the responsible staff member on an active service order.
 */
export function useAssignServiceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number | null }) => {
      const response = await axiosInstance.patch<ServiceOrder>(`/service-orders/${id}/assignee`, { employee_id });
      return response.data;
    },
    onSuccess: (order) => {
      queryClient.setQueryData(serviceOrderKeys.detail(order.id), order);
      queryClient.invalidateQueries({ queryKey: serviceOrderKeys.all });
    },
  });
}

/**
 * Logs that a firm, open service order was communicated to a staff member via WhatsApp.
 */
export function useRecordServiceOrderWhatsAppNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number }) => {
      const response = await axiosInstance.post<ServiceOrder>(`/service-orders/${id}/whatsapp-notified`, { employee_id });
      return response.data;
    },
    onSuccess: (order) => {
      queryClient.setQueryData(serviceOrderKeys.detail(order.id), order);
      queryClient.invalidateQueries({ queryKey: serviceOrderKeys.all });
    },
  });
}


