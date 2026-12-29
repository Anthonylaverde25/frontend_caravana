import type { FemalesWithBulls } from "../entities/PaddockOccupancy";
import type { PaddockWaterlogging } from "../entities/PaddockWaterlogging";
import { waterLabel } from "./paddockWaterloggingRules";

export type BatchMarkKind = "service" | "unplanned" | "water";

/** One thing worth knowing of a batch before moving it. `on` says whether it is so today. */
export interface BatchMark {
  kind: BatchMarkKind;
  on: boolean;
  label: string;
}

/**
 * The marks of a batch, always the three and in the same order, so a list can be read by column.
 * The water is that of its paddock (null in a dry one); a batch in no paddock has none.
 */
export function batchMarks(
  batch: FemalesWithBulls,
  waterlogging: Pick<PaddockWaterlogging, "extent"> | null,
): BatchMark[] {
  const inService = batch.serviceFemales > 0;
  const unplanned = batch.unplannedFemales > 0;

  return [
    {
      kind: "service",
      on: inService,
      label: inService ? "En servicio" : "No está en servicio",
    },
    {
      kind: "unplanned",
      on: unplanned,
      label: unplanned
        ? "Con toros, sin planificar"
        : "No está con toros sin planificar",
    },
    {
      kind: "water",
      on: waterlogging !== null,
      label: waterlogging ? waterLabel(waterlogging) : "Sin anegamiento",
    },
  ];
}
