import type { DiagnosisFemale } from '@/features/gestation/hooks/useServiceOrders';
import { VERDICT_SHORT_LABELS, formatDay } from '@/ui/gestation/utils/reproductiveVerdict';
import { type EntryResult, emptyConfirmFrom } from '@/core/service-orders/domain/rules/diagnosisEntry';
import { correctionOf } from '@/core/service-orders/domain/rules/tactoCorrections';

export interface VerdictNotices {
  /** What deserves a look before saving: a re-check, an early empty. */
  warning?: string;
  /** What only informs: the verdict this round replaces. */
  info?: string;
}

/**
 * Non-blocking notices of a row of the tacto sheet, shown before saving: the verdict the female
 * already had (a re-check replaces it), an empty that must be re-checked, an empty to confirm, and
 * an empty stated before her own detection day (her last day with the bull + 45): an early
 * pregnancy may still be undetectable, so it stays "a confirmar".
 */
export function previousVerdictNotices(female: DiagnosisFemale, result: EntryResult, roundDate: string): VerdictNotices {
  const warnings: string[] = [];
  let info: string | undefined;
  const previous = female.previous_diagnosis;

  if (female.other_order?.kind === 'LOAD_THERE') {
    warnings.push(`Su servicio es ${female.other_order.code}: el tacto se carga en esa orden.`);
  }

  if (female.reproductive_status === 'UNCHECKED' && previous?.verdict === 'EMPTY') {
    warnings.push(`Vacía el ${formatDay(previous.round_date)} · siguió expuesta: re-tactar.`);
  } else if (female.reproductive_status === 'UNCHECKED' && previous?.verdict === 'PREGNANT') {
    warnings.push(`Preñada el ${formatDay(previous.round_date)} · pérdida: re-tactar.`);
  } else if (female.is_provisional_empty) {
    warnings.push(`Vacía el ${formatDay(female.diagnosed_at)} con los toros en el lote: re-tactar.`);
  } else if (female.is_empty_to_confirm && result === 'UNCHECKED') {
    info = `Vacía el ${formatDay(female.diagnosed_at)}, a confirmar: re-tactar desde el ${formatDay(female.empty_confirm_from)}.`;
  } else if (correctionOf(female, result, roundDate)) {
    info = `Ya tenía ${VERDICT_SHORT_LABELS[female.reproductive_status]} en este tacto: al guardar se pide el motivo de la corrección.`;
  } else if (female.reproductive_status !== 'UNCHECKED' && result !== 'UNCHECKED') {
    info = `Ya tenía ${VERDICT_SHORT_LABELS[female.reproductive_status]} del ${formatDay(female.diagnosed_at)}; se reemplaza.`;
  }

  const confirmFrom = result === 'EMPTY' ? emptyConfirmFrom(female, roundDate) : null;
  if (confirmFrom && roundDate < confirmFrom) {
    warnings.push(`Antes del ${formatDay(confirmFrom)} (45 días desde su último día con el toro) puede ser una preñez temprana todavía no detectable: queda a confirmar.`);
  }

  return { warning: warnings.length > 0 ? warnings.join(' ') : undefined, info };
}
