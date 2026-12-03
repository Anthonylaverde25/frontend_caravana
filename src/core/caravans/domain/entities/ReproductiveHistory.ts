/**
 * A female's reproductive history, as GET /caravans/{id}/reproductive-history answers it: every
 * service she was in with its verdict, and every pregnancy with how it ended, newest first.
 */
export type ReproductiveEventKind =
  | 'SERVICE'
  | 'PREGNANT'
  | 'CALVED'
  | 'CALF_DIED_AT_FOOT'
  | 'STILLBORN'
  | 'ABORTION'
  | 'PREGNANCY_LOST'
  | 'EMPTY_AT_RECHECK'
  | 'DIED_PREGNANT'
  | 'SOLD_PREGNANT';

export interface ReproductiveEvent {
  date: string | null;
  kind: ReproductiveEventKind;
  title: string;
  detail: string | null;
  service_order_id: number | null;
  service_order_code: string | null;
  gestation_id: number | null;
  calf: { id: number; identification: string | null } | null;
  /** Months of pregnancy when it was lost. */
  gestation_months: number | null;
}

export interface ReproductiveHistory {
  caravan: { id: number; identification: string | null; label: string; sex: string | null };
  /** False without a breeding permission: the events are not shown. */
  allowed: boolean;
  state: { code: string; label: string; milk_until: string | null; calf_lost_on: string | null } | null;
  events: ReproductiveEvent[];
}

/** The kinds where the calf was lost: drawn as a loss on the timeline. */
export const CALF_LOSS_KINDS: ReadonlySet<ReproductiveEventKind> = new Set([
  'CALF_DIED_AT_FOOT',
  'STILLBORN',
  'ABORTION',
  'PREGNANCY_LOST',
  'DIED_PREGNANT'
]);
