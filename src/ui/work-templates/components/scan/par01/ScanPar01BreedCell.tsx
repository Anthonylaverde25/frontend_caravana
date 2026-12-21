import React from "react";
import {
  Box,
  MenuItem,
  SxProps,
  TextField,
  Theme,
  Tooltip,
} from "@mui/material";
import type { CalfBreedProposal } from "@/core/breeds/domain/entities/Breed";
import { proposalTooltip } from "@/ui/birth-orders/components/grid/calfBreedProposalLabel";
import { findBreed } from "./par01Catalog";

interface ScanPar01BreedCellProps {
  /** The breed as read off the paper, or as chosen: a name of the catalog. */
  value: string;
  breeds: { id: number; name: string }[];
  error: boolean;
  disabled: boolean;
  sx: SxProps<Theme>;
  onChange: (value: string) => void;
  /** The breed its parents give the calf: what a blank breed is saved as (3.2). */
  proposal?: CalfBreedProposal;
}

/**
 * The breed of the calf, chosen from the catalog. A reading that matches a breed of the catalog
 * (accents, case and spaces aside, as the server matches it) is selected; a blank one waits to be
 * chosen; one that is not in the catalog stays visible as read, marked, until it is corrected.
 * Blank, the calf takes the breed its parents give: shown as "propuesta", or why there is none.
 */
export const ScanPar01BreedCell: React.FC<ScanPar01BreedCellProps> = ({
  value,
  breeds,
  error,
  disabled,
  sx,
  onChange,
  proposal,
}) => {
  const read = value.trim();
  const match = findBreed(
    breeds.map((b) => ({ ...b, colors: [] })),
    read,
  );
  const unknown = read !== "" && !match && breeds.length > 0;

  const blankLabel = () => {
    if (disabled || !proposal) return <em>Sin raza</em>;
    if (proposal.breed_id === null) return <em>Sin raza · ver motivo</em>;

    return (
      <>
        {proposal.breed_name}
        <Box
          component="span"
          sx={{ color: "success.main", fontSize: "0.72rem", ml: 0.75 }}
        >
          {proposal.by_threshold ? "propuesta · por umbral" : "propuesta"}
        </Box>
      </>
    );
  };

  return (
    <Tooltip
      title={read === "" && !disabled ? proposalTooltip(proposal, "") : ""}
      placement="top"
    >
      <TextField
        select
        fullWidth
        variant="outlined"
        disabled={disabled}
        error={error || unknown}
        value={match ? match.name : read}
        onChange={(e) => onChange(e.target.value)}
        SelectProps={{
          displayEmpty: true,
          renderValue: (selected) =>
            selected === "" ? blankLabel() : String(selected),
        }}
        sx={sx}
      >
        <MenuItem value="">
          <em>Sin raza</em>
        </MenuItem>
        {breeds.map((breed) => (
          <MenuItem key={breed.id} value={breed.name}>
            {breed.name}
          </MenuItem>
        ))}
        {(unknown || (read !== "" && breeds.length === 0)) && (
          <MenuItem value={read}>Leído: «{read}»</MenuItem>
        )}
      </TextField>
    </Tooltip>
  );
};

export default ScanPar01BreedCell;
