import type { ConceptionQuestion } from "../entities/Closing";
import type { ScreenDiagnosisPayload } from "../entities/Diagnosis";
import {
  type DiagnosisEntryState,
  entryProblem,
  toPayload,
} from "./diagnosisEntry";

/** The rows of the tacto the closing could ask about: pregnant ones with usable months. */
export function datedPregnancies(
  entries: DiagnosisEntryState,
): ScreenDiagnosisPayload[] {
  return toPayload(entries).diagnoses.filter(
    (row) =>
      row.is_pregnant &&
      row.gestation_months &&
      entryProblem(entries[row.caravan_id]) === null,
  );
}

const monthsLabel = (months: number): string =>
  `${months.toLocaleString("es-AR")} ${months === 1 ? "mes" : "meses"}`;

/**
 * What each row says when its months place the pregnancy before this service, on days she was with
 * other bulls: a typing mistake is corrected at once; otherwise the closing asks (D20). A question
 * about months that were changed since then says nothing.
 */
export function conceptionNotices(
  questions: ConceptionQuestion[],
  entries: DiagnosisEntryState,
): Record<number, string> {
  const typed = new Map(
    datedPregnancies(entries).map((row) => [
      row.caravan_id,
      row.gestation_months,
    ]),
  );
  const notices: Record<number, string> = {};

  questions.forEach((question) =>
    question.females.forEach(({ caravan_id, months }) => {
      if (typed.get(caravan_id) !== months) return;

      notices[caravan_id] =
        `Con ${monthsLabel(months)}, ya estaría preñada cuando empezó este servicio. Se pregunta al cerrar.`;
    }),
  );

  return notices;
}
