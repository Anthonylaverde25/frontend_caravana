import type { EnqueueSnackbar } from 'notistack';

/** The backend's warning on a tacto row whose months place the conception outside her service. */
export interface ConceptionWarning {
  caravan_id: number;
  identification: string;
  direction: 'BEFORE' | 'AFTER';
  days: number;
  message: string;
}

const AUTO_HIDE_MS = 20000;
const MAX_DETAILED = 3;

/** Warnings carried by the rows of a bulk tacto answer (each row may hold one). */
export function conceptionWarningsOf(rows: unknown): string[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => (row as { conception_warning?: ConceptionWarning | null })?.conception_warning?.message)
    .filter((message): message is string => typeof message === 'string' && message !== '');
}

/**
 * The tacto was recorded; these rows were left as an open incident of the order. Shown long
 * enough to act on them while the cow is still at the chute.
 */
export function notifyConceptionWarnings(enqueueSnackbar: EnqueueSnackbar, messages: string[]): void {
  if (messages.length === 0) return;

  if (messages.length <= MAX_DETAILED) {
    messages.forEach((message) =>
      enqueueSnackbar(`${message} Quedó como novedad en la orden.`, { variant: 'warning', autoHideDuration: AUTO_HIDE_MS })
    );
    return;
  }

  const tags = messages.map((message) => message.split(':')[0]).join(', ');
  enqueueSnackbar(
    `${messages.length} vientres con la concepción fuera del servicio (${tags}). Revisá los meses o la fecha del servicio: quedaron como novedad en la orden.`,
    { variant: 'warning', autoHideDuration: AUTO_HIDE_MS }
  );
}
