import type { EnqueueSnackbar } from 'notistack';

const AUTO_HIDE_MS = 20000;
const MAX_DETAILED = 3;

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
