import React from "react";
import { Alert, Button } from "@mui/material";
import type {
  WeighingIncidentDeclaration,
  WeighingMilestone,
} from "@/features/milestone-weighings/types";
import WeighingIncidentField from "./WeighingIncidentField";
import { weightLabel } from "./milestoneWeighingFormat";

interface WeighLaterBarProps {
  milestone: WeighingMilestone;
  /** Calves without a weight and not yet marked «Se pesa después». */
  missing: number;
  /** Calves marked «Se pesa después». */
  weighLater: number;
  onMarkMissing: () => void;
  /** The optional weighing problem, offered once some calves are weighed later. */
  incident?: WeighingIncidentDeclaration | null;
  onIncidentChange?: (value: WeighingIncidentDeclaration | null) => void;
}

/**
 * Above a grid of calves born or weaned: how many still need their weight, and the one click that
 * marks them «Se pesa después». Every calf goes with its weight or with that mark; weighing later is
 * normal work, it raises nothing.
 */
export const WeighLaterBar: React.FC<WeighLaterBarProps> = ({
  milestone,
  missing,
  weighLater,
  onMarkMissing,
  incident = null,
  onIncidentChange,
}) => {
  if (missing === 0 && weighLater === 0) {
    return null;
  }

  const label = weightLabel(milestone);

  return (
    <>
      <Alert
        severity={missing > 0 ? "warning" : "info"}
        sx={{ fontSize: 'support', py: 0.5, mb: 1.5, alignItems: "center" }}
        action={
          missing > 0 ? (
            <Button
              size="small"
              onClick={onMarkMissing}
              sx={{ fontWeight: 600, textTransform: "none" }}
            >
              Se pesan después ({missing})
            </Button>
          ) : undefined
        }
      >
        {missing > 0
          ? `${missing} ${missing === 1 ? "cría no tiene" : "crías no tienen"} ${label}: cargalo, o marcá las que se pesan después.`
          : `${weighLater} ${weighLater === 1 ? "cría se pesa" : "crías se pesan"} después: ${weighLater === 1 ? "queda pendiente" : "quedan pendientes"} dentro del plazo de la empresa.`}
      </Alert>
      {onIncidentChange && weighLater > 0 && (
        <WeighingIncidentField value={incident} onChange={onIncidentChange} />
      )}
    </>
  );
};

export default WeighLaterBar;
