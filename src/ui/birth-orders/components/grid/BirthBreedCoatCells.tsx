import React from "react";
import {
  Box,
  MenuItem,
  SxProps,
  TableCell,
  TextField,
  Theme,
  Tooltip,
} from "@mui/material";
import type {
  BreedColor,
  CalfBreedProposal,
} from "@/core/breeds/domain/entities/Breed";
import { proposalTag, proposalTooltip } from "./calfBreedProposalLabel";

export interface BirthBreedOption {
  id: number;
  name: string;
  /** The coats (pelajes) the breed admits. */
  colors: BreedColor[];
}

interface BirthBreedCoatCellsProps {
  breedId: number | "";
  colorId: number | "";
  breeds: BirthBreedOption[];
  disabled: boolean;
  breedError: boolean;
  colorError: boolean;
  cellSx: SxProps<Theme>;
  inputSx: SxProps<Theme>;
  onChange: (change: {
    calfBreedId?: number | "";
    calfColorId?: number | "";
  }) => void;
  /** The breed its parents give the calf; an empty breed keeps it. */
  proposal?: CalfBreedProposal;
}

/**
 * The breed and the coat (pelaje) of a live calf, as an entry order chooses them: the coats offered
 * are the ones the breed admits; without a breed, any coat of the catalog. Changing the breed drops
 * a coat it does not admit. Left empty, the calf takes the breed its parents give (the proposal).
 */
export const BirthBreedCoatCells: React.FC<BirthBreedCoatCellsProps> = ({
  breedId,
  colorId,
  breeds,
  disabled,
  breedError,
  colorError,
  cellSx,
  inputSx,
  onChange,
  proposal,
}) => {
  const effectiveId = breedId === "" ? (proposal?.breed_id ?? "") : breedId;
  const breed =
    effectiveId === "" ? undefined : breeds.find((b) => b.id === effectiveId);
  const allCoats = [
    ...new Map(breeds.flatMap((b) => b.colors).map((c) => [c.id, c])).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));
  const coats = breed ? breed.colors : allCoats;

  const changeBreed = (next: number | "") => {
    const admits =
      next === "" ||
      colorId === "" ||
      (breeds.find((b) => b.id === next)?.colors ?? []).some(
        (c) => c.id === colorId,
      );

    onChange({ calfBreedId: next, ...(admits ? {} : { calfColorId: "" }) });
  };

  return (
    <>
      <TableCell sx={cellSx}>
        <Tooltip
          title={disabled ? "" : proposalTooltip(proposal, breedId)}
          placement="top"
        >
          <TextField
            select
            fullWidth
            variant="outlined"
            disabled={disabled}
            error={breedError}
            value={effectiveId}
            SelectProps={{
              displayEmpty: true,
              renderValue: (selected) => {
                const name = breeds.find((b) => b.id === selected)?.name;
                const tag = disabled ? null : proposalTag(proposal, breedId);

                if (!name)
                  return (
                    <em>
                      {!disabled && proposal?.breed_id === null
                        ? "Sin raza · ver motivo"
                        : "Sin raza"}
                    </em>
                  );

                return (
                  <>
                    {name}
                    {tag && (
                      <Box
                        component="span"
                        sx={{
                          color:
                            tag === "a mano"
                              ? "text.secondary"
                              : "success.main",
                          fontSize: "0.72rem",
                          ml: 0.75,
                        }}
                      >
                        {tag}
                      </Box>
                    )}
                  </>
                );
              },
            }}
            onChange={(e) =>
              changeBreed(
                e.target.value === "" ||
                  Number(e.target.value) === proposal?.breed_id
                  ? ""
                  : Number(e.target.value),
              )
            }
            sx={inputSx}
          >
            {/* With a proposal, empty means "the proposal": the calf is never left without breed by hand. */}
            {(proposal?.breed_id ?? null) === null && (
              <MenuItem value="">
                <em>Sin raza</em>
              </MenuItem>
            )}
            {breeds.map((b) => (
              <MenuItem key={b.id} value={b.id}>
                {b.name}
                {b.id === proposal?.breed_id ? " (propuesta)" : ""}
              </MenuItem>
            ))}
          </TextField>
        </Tooltip>
      </TableCell>
      <TableCell sx={cellSx}>
        <TextField
          select
          fullWidth
          variant="outlined"
          disabled={disabled || (breed !== undefined && coats.length === 0)}
          error={colorError}
          value={coats.some((c) => c.id === colorId) ? colorId : ""}
          onChange={(e) =>
            onChange({
              calfColorId: e.target.value === "" ? "" : Number(e.target.value),
            })
          }
          sx={inputSx}
        >
          <MenuItem value="">
            <em>
              {breed && coats.length === 0
                ? "La raza no tiene pelajes"
                : "Sin pelaje"}
            </em>
          </MenuItem>
          {coats.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.name}
            </MenuItem>
          ))}
        </TextField>
      </TableCell>
    </>
  );
};

export default BirthBreedCoatCells;
