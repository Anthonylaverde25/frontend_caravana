import React, { useMemo } from 'react';
import { Box, Divider, MenuItem, TextField } from '@mui/material';
import type { SireDTO } from '@/core/caravans/domain/entities/Caravan';
import type { PaternitySireOption } from '@/features/paternity/hooks/usePendingPaternities';
import { canSire, castrationHint, conceptionWindowFor } from '@/features/paternity/sireEligibility';
import { suggestedSire } from '@/core/birth-orders/domain/rules/birthFemales';

interface BirthSireCellProps {
  sires: SireDTO[];
  males: PaternitySireOption[];
  /** The calving day, to offer only the males that could sire this calf; today while unset. */
  birthDate: string;
  value: number | '';
  onChange: (value: number | '') => void;
  disabled: boolean;
  error: boolean;
  sx: object;
}

const hintSx = { ml: 1, fontSize: 'min', fontWeight: 600, color: 'warning.main' } as const;

/**
 * The sire of a live calf: optional. Empty means "what the gestation says" — its confirmed sire —
 * or, without one, the calf waits in "Paternidad pendiente", even with a single candidate. The
 * candidates of the service come first; any other male that could sire it at its conception can be
 * chosen (never a calf, or one castrated or too young then). One castrated since is marked.
 */
export const BirthSireCell: React.FC<BirthSireCellProps> = ({ sires, males, birthDate, value, onChange, disabled, error, sx }) => {
  const suggested = suggestedSire(sires);
  const emptyLabel = suggested
    ? `Confirmado: ${suggested.identification}${suggested.semen_sire_id != null ? ' (Semen IA)' : ''}`
    : sires.length > 0
      ? 'Sin asignar (Paternidad pendiente)'
      : 'Desconocido';
  const window = useMemo(() => conceptionWindowFor(birthDate), [birthDate]);
  const malesById = useMemo(() => new Map(males.map((male) => [male.id, male])), [males]);
  const selectableSires = useMemo(() => sires.filter((s): s is SireDTO & { id: number } => s.id !== null), [sires]);
  const others = useMemo(
    () => males.filter((male) => !selectableSires.some((s) => s.id === male.id) && (canSire(male, window) || male.id === value)),
    [males, selectableSires, window, value]
  );

  return (
    <TextField
      select
      fullWidth
      variant="outlined"
      disabled={disabled}
      error={error}
      value={value}
      onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      SelectProps={{
        displayEmpty: true,
        renderValue: (v) => (v === '' ? emptyLabel : (malesById.get(v as number)?.identification ?? selectableSires.find((s) => s.id === v)?.identification ?? String(v)))
      }}
      sx={sx}
    >
      <MenuItem value="">
        <em>{emptyLabel}</em>
      </MenuItem>
      {selectableSires.map((sire) => {
        const castration = castrationHint(malesById.get(sire.id), window);
        return (
          <MenuItem key={`s-${sire.id}`} value={sire.id}>
            ⭐ {sire.identification}
            {sire.is_confirmed ? ' (confirmado)' : ''}
            {castration && (
              <Box component="span" sx={hintSx}>
                · {castration}
              </Box>
            )}
          </MenuItem>
        );
      })}
      {selectableSires.length > 0 && others.length > 0 && <Divider />}
      {others.map((male) => {
        const castration = castrationHint(male, window);
        return (
          <MenuItem key={male.id} value={male.id}>
            {male.identification}
            {castration && (
              <Box component="span" sx={hintSx}>
                · {castration}
              </Box>
            )}
          </MenuItem>
        );
      })}
    </TextField>
  );
};

export default BirthSireCell;
