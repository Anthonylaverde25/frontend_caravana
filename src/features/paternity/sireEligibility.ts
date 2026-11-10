import type { PaternitySireOption } from './hooks/usePendingPaternities';

/** When a calf was conceived, estimated back from its birth (gestation of 270 to 295 days). */
export interface ConceptionWindow {
  from: string;
  to: string;
}

const MIN_GESTATION_DAYS = 270;
const MAX_GESTATION_DAYS = 295;

const shiftDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const formatDay = (isoDate: string): string => {
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
};

/** Same estimate as the backend ConceptionWindow. */
export const conceptionWindowFor = (birthDate: string): ConceptionWindow => ({
  from: shiftDays(birthDate, -MAX_GESTATION_DAYS),
  to: shiftDays(birthDate, -MIN_GESTATION_DAYS),
});

/** Whether his fertile span crosses the conception: the rule the backend also enforces on save. */
export const canSire = (male: PaternitySireOption, window: ConceptionWindow): boolean =>
  (male.fertile_from === null || male.fertile_from <= window.to) && (male.fertile_until === null || male.fertile_until >= window.from);

/** Castrated during or after the conception: he could be the father, but it must be visible. */
const castratedSince = (male: PaternitySireOption | undefined, window: ConceptionWindow): male is PaternitySireOption & { castrated_on: string } =>
  Boolean(male?.castrated_on && male.castrated_on >= window.from);

/** The short mark next to the option, or null. */
export function castrationHint(male: PaternitySireOption | undefined, window: ConceptionWindow): string | null {
  if (!castratedSince(male, window)) return null;
  const category = male.category_name ? `hoy ${male.category_name.toLowerCase()}, ` : '';
  const when = male.castrated_on > window.to ? 'después de' : 'durante';
  return `${category}castrado el ${formatDay(male.castrated_on)} (${when} la concepción)`;
}

/** The row notice once he is chosen, or null. */
export function castrationNotice(male: PaternitySireOption | undefined, window: ConceptionWindow): string | null {
  if (!castratedSince(male, window)) return null;
  const when = male.castrated_on > window.to ? 'después de' : 'durante';
  return `Se castró el ${formatDay(male.castrated_on)}, ${when} la concepción estimada (${formatDay(window.from)} – ${formatDay(window.to)}): pudo ser el padre.`;
}
