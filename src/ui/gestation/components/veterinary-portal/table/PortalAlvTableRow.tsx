import React, { useMemo } from "react";
import {
  TableRow,
  TableCell,
  Checkbox,
  Stack,
  Avatar,
  Box,
  Typography,
  Chip,
  Select,
  MenuItem,
  TextField,
  useTheme,
  alpha,
} from "@mui/material";
import {
  LabSampleStatus,
  PortalBull,
} from "@/core/veterinary/domain/VeterinaryTypes";
import {
  PortalBullDraft,
  PortalPathogenColumn,
} from "../PortalBullEvaluationRow";

interface PortalAlvTableRowProps {
  index: number;
  bull: PortalBull;
  pathogens: PortalPathogenColumn[];
  selected: boolean;
  draft: PortalBullDraft;
  onToggle: (caravanId: number) => void;
  onDraftChange: (caravanId: number, patch: Partial<PortalBullDraft>) => void;
  onResultChange: (
    caravanId: number,
    pathogenId: number,
    status: LabSampleStatus,
  ) => void;
  isEven?: boolean;
}

/**
 * High-density veterinary evaluation table row matching PedigreeTableRow pattern.
 * Uses system MUI typography, Avatar badge, and compact form controls.
 */
export const PortalAlvTableRow: React.FC<PortalAlvTableRowProps> = ({
  index,
  bull,
  pathogens,
  selected,
  draft,
  onToggle,
  onDraftChange,
  onResultChange,
  isEven = false,
}) => {
  const theme = useTheme();

  const zebraBg = alpha(theme.palette.text.primary, 0.02);
  const rowBg = selected
    ? theme.palette.tone.done.soft
    : isEven
      ? zebraBg
      : "inherit";

  const bodyCellStyle = {
    px: 1.25,
    py: 0.85,
    borderRight: "1px solid",
    borderBottom: "1px solid",
    borderColor: 'divider',
    fontSize: 'data',
  };

  // Compute live dictamen
  const dictamen = useMemo<{
    label: string;
    color: "success" | "error" | "warning" | "default";
  }>(() => {
    const resultsList = Object.values(draft.results || {});
    if (resultsList.some((r) => r === "POSITIVE_DETECTED")) {
      return { label: "No Apto", color: "error" };
    }

    const allTested =
      pathogens.length > 0 &&
      pathogens.every(
        (p) => draft.results[p.id] && draft.results[p.id] !== "PENDING_RESULTS",
      );

    if (selected && allTested) {
      return { label: "Apto", color: "success" };
    }

    return { label: "Pendiente", color: "default" };
  }, [draft.results, pathogens, selected]);

  const getPathogenColors = (status?: LabSampleStatus) => {
    switch (status) {
      case "POSITIVE_DETECTED":
        return {
          bgcolor: theme.palette.tone.danger.soft,
          color: theme.palette.error.main,
          borderColor: theme.palette.tone.danger.main,
        };
      case "PENDING_RESULTS":
        return {
          bgcolor: theme.palette.tone.attention.soft,
          color: theme.palette.warning.main,
          borderColor: theme.palette.tone.attention.main,
        };
      case "NEGATIVE_CLEARED":
      default:
        return {
          bgcolor: theme.palette.tone.done.soft,
          color: theme.palette.success.dark,
          borderColor: theme.palette.tone.done.main,
        };
    }
  };

  return (
    <TableRow
      hover
      sx={{
        bgcolor: rowBg,
        "&:hover": {
          bgcolor: selected
            ? 'tone.done.soft'
            : 'action.hover',
        },
        transition: "background-color 0.15s ease",
      }}
    >
      {/* 0. Checkbox */}
      <TableCell
        sx={{ ...bodyCellStyle, textAlign: "center", p: 0.5, width: 44 }}
      >
        <Checkbox
          size="small"
          checked={selected}
          onChange={() => onToggle(bull.caravan_id)}
          sx={{
            p: 0.5,
            color: "primary.main",
            "&.Mui-checked": { color: "success.main" },
          }}
        />
      </TableCell>

      {/* 1. Index */}
      <TableCell
        sx={{
          ...bodyCellStyle,
          textAlign: "center",
          color: "text.secondary",
          fontSize: 'data',
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          width: 44,
        }}
      >
        {index}
      </TableCell>

      {/* 2. Caravana / Animal */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 170 }}>
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Avatar
            sx={{
              width: 26,
              height: 26,
              bgcolor: "info.light",
              color: "info.contrastText",
              fontSize: 'min',
              fontWeight: 600,
            }}
          >
            ♂
          </Avatar>
          <Box>
            <Typography
              sx={{
                fontVariantNumeric: 'tabular-nums',
                fontWeight: 600,
                color: "primary.main",
                fontSize: 'support',
                lineHeight: 1.1,
              }}
            >
              #{bull.identification}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: 'min',
                display: "block",
              }}
            >
              {bull.aptitude_status === "FIT_VALIDATED"
                ? "Apto vigente"
                : bull.aptitude_status === "REJECTED_DISQUALIFIED"
                  ? "No apto"
                  : "Pendiente evaluación"}
            </Typography>
          </Box>
        </Stack>
      </TableCell>

      {/* 3. C.E. (cm) */}
      <TableCell sx={{ ...bodyCellStyle, width: 90, textAlign: "center" }}>
        <TextField
          size="small"
          type="number"
          placeholder="CE cm"
          value={draft.scrotal_circumference_cm}
          onChange={(e) =>
            onDraftChange(bull.caravan_id, {
              scrotal_circumference_cm: e.target.value,
            })
          }
          inputProps={{
            step: 0.5,
            style: {
              textAlign: "center",
              fontSize: "0.8125rem",
              padding: "4px 6px",
              height: 20,
            },
          }}
          sx={{
            width: "100%",
            bgcolor: "background.paper",
            "& .MuiOutlinedInput-root": { borderRadius: "4px" },
          }}
        />
      </TableCell>

      {/* 4. CC (1-5) */}
      <TableCell sx={{ ...bodyCellStyle, width: 80, textAlign: "center" }}>
        <TextField
          size="small"
          type="number"
          placeholder="CC"
          value={draft.body_condition_score}
          onChange={(e) =>
            onDraftChange(bull.caravan_id, {
              body_condition_score: e.target.value,
            })
          }
          inputProps={{
            min: 1,
            max: 5,
            step: 0.5,
            style: {
              textAlign: "center",
              fontSize: "0.8125rem",
              padding: "4px 6px",
              height: 20,
            },
          }}
          sx={{
            width: "100%",
            bgcolor: "background.paper",
            "& .MuiOutlinedInput-root": { borderRadius: "4px" },
          }}
        />
      </TableCell>

      {/* 5. Libido */}
      <TableCell sx={{ ...bodyCellStyle, width: 115 }}>
        <Select
          size="small"
          value={draft.libido}
          onChange={(e) =>
            onDraftChange(bull.caravan_id, { libido: e.target.value })
          }
          sx={{
            width: "100%",
            fontSize: 'support',
            height: 28,
            bgcolor: "background.paper",
            borderRadius: "4px",
          }}
        >
          <option value="BAJA" style={{ display: "none" }} />
          <MenuItem value="BAJA" sx={{ fontSize: 'support' }}>
            Baja
          </MenuItem>
          <MenuItem value="MEDIA" sx={{ fontSize: 'support' }}>
            Media
          </MenuItem>
          <MenuItem value="ALTA" sx={{ fontSize: 'support' }}>
            Alta
          </MenuItem>
          <MenuItem value="MUY_ALTA" sx={{ fontSize: 'support' }}>
            Muy alta
          </MenuItem>
        </Select>
      </TableCell>

      {/* 6..N Dynamic Pathogens */}
      {pathogens.map((pathogen) => {
        const currentStatus = draft.results[pathogen.id] ?? "NEGATIVE_CLEARED";
        const colors = getPathogenColors(currentStatus);

        return (
          <TableCell key={pathogen.id} sx={{ ...bodyCellStyle, minWidth: 130 }}>
            <Select
              size="small"
              value={currentStatus}
              onChange={(e) =>
                onResultChange(
                  bull.caravan_id,
                  pathogen.id,
                  e.target.value as LabSampleStatus,
                )
              }
              sx={{
                width: "100%",
                fontSize: 'support',
                fontWeight: 600,
                height: 28,
                bgcolor: colors.bgcolor,
                color: colors.color,
                borderRadius: "4px",
                border: "1px solid",
                borderColor: colors.borderColor,
                "& .MuiOutlinedInput-notchedOutline": { border: "none" },
              }}
            >
              <MenuItem
                value="NEGATIVE_CLEARED"
                sx={{
                  fontSize: 'support',
                  color: "success.dark",
                  fontWeight: 600,
                }}
              >
                Negativo
              </MenuItem>
              <MenuItem
                value="POSITIVE_DETECTED"
                sx={{
                  fontSize: 'support',
                  color: "error.main",
                  fontWeight: 600,
                }}
              >
                Positivo
              </MenuItem>
              <MenuItem
                value="PENDING_RESULTS"
                sx={{
                  fontSize: 'support',
                  color: "warning.main",
                  fontWeight: 600,
                }}
              >
                Pendiente
              </MenuItem>
            </Select>
          </TableCell>
        );
      })}

      {/* Observaciones */}
      <TableCell sx={{ ...bodyCellStyle, minWidth: 180 }}>
        <TextField
          size="small"
          placeholder="Aplomos normales, sin lesiones"
          value={draft.aplomo_notes}
          onChange={(e) =>
            onDraftChange(bull.caravan_id, { aplomo_notes: e.target.value })
          }
          inputProps={{
            style: {
              fontSize: "0.8125rem",
              padding: "4px 8px",
              height: 20,
            },
          }}
          sx={{
            width: "100%",
            bgcolor: "background.paper",
            "& .MuiOutlinedInput-root": { borderRadius: "4px" },
          }}
        />
      </TableCell>

      {/* Dictamen */}
      <TableCell sx={{ ...bodyCellStyle, textAlign: "center", width: 95 }}>
        <Chip
          label={dictamen.label}
          size="small"
          color={dictamen.color}
          variant={dictamen.color === "default" ? "outlined" : "filled"}
          sx={{
            height: 22,
            fontSize: 'min',
            fontWeight: 600,
            borderRadius: "4px",
          }}
        />
      </TableCell>
    </TableRow>
  );
};

export default PortalAlvTableRow;
