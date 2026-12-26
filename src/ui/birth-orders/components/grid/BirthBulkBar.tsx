import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { toast } from 'sonner';
import type { BirthOutcome } from '@/features/birth-orders/types';
import { type BirthRollFemale, type BirthRollValue, emptyBirthValue } from '@/core/birth-orders/domain/entities/BirthRoll';
import { isDeclared } from '@/core/birth-orders/domain/rules/birthRow';
import type { BirthRollState } from './useBirthRollState';

interface BirthBulkBarProps {
  /** The rows on screen: a search or a filter narrows what the bar reaches. */
  females: BirthRollFemale[];
  state: BirthRollState;
  /** An order also offers "No parió en fecha" (N). */
  allowOverdue: boolean;
}

interface BulkOption {
  label: string;
  color: 'success' | 'error' | 'warning';
  outcome: BirthOutcome;
}

const OPTIONS: BulkOption[] = [
  { label: 'Parieron', color: 'success', outcome: 'LIVE' },
  { label: 'Nacieron muertos', color: 'error', outcome: 'STILLBORN' },
  { label: 'Murieron al pie', color: 'warning', outcome: 'PERINATAL_DEATH' }
];

const SEXES: { label: string; sex: 'M' | 'H' }[] = [
  { label: 'Machos', sex: 'M' },
  { label: 'Hembras', sex: 'H' }
];

const lineSx = { display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' } as const;
// The theme paints a disabled primary button like an active one.
const buttonSx = {
  textTransform: 'none',
  fontWeight: 600,
  '&.Mui-disabled': { color: 'text.disabled', borderColor: 'divider', opacity: 0.6 }
} as const;

const rows = (count: number): string => `${count} ${count === 1 ? 'vientre' : 'vientres'}`;
const calves = (count: number): string => `${count} ${count === 1 ? 'cría' : 'crías'}`;

/**
 * The same result for every row still without one, and the same sex for every live calf still
 * without it, in the shape of the tacto bulk bar. What is already stated is never written over: the
 * exceptions may be loaded before or corrected after. The sex of a dead calf is optional, so it is
 * left as the operator loaded it.
 * Always on screen, so the rows do not move under the pointer, and every click can be undone.
 */
export const BirthBulkBar: React.FC<BirthBulkBarProps> = ({ females, state, allowOverdue }) => {
  const blank = females.filter((f) => !isDeclared(state.valueOf(f.caravanId)));
  const stated = females.filter((f) => isDeclared(state.valueOf(f.caravanId)));
  // A female already reported past her due date is not reported again.
  const reportable = blank.filter((f) => !f.overdueReportedAt);
  const unsexed = stated.filter((f) => {
    const value = state.valueOf(f.caravanId);

    return value.outcome === 'LIVE' && value.calfSex === '';
  });

  const apply = (targets: BirthRollFemale[], change: Partial<BirthRollValue>, message: string) => {
    // Undoing gives back only what the click changed: whatever was loaded since stays.
    const fields = Object.keys(change) as (keyof BirthRollValue)[];
    const before = targets.map((f) => {
      const value = state.valueOf(f.caravanId);

      return { id: f.caravanId, value: Object.fromEntries(fields.map((field) => [field, value[field]])) as Partial<BirthRollValue> };
    });
    targets.forEach((f) => state.patch(f.caravanId, change));
    toast.success(message, {
      action: { label: 'Deshacer', onClick: () => before.forEach(({ id, value }) => state.patch(id, value)) }
    });
  };

  return (
    <Paper variant="outlined" sx={{ px: 1.5, py: 1, borderRadius: '8px', display: 'grid', gap: 0.75 }}>
      <Box sx={lineSx}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {blank.length > 0 ? `Marcar ${rows(blank.length)} sin resultado:` : 'Todos los vientres visibles tienen resultado'}
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          {OPTIONS.map((option) => (
            <Button
              key={option.outcome}
              size="small"
              variant="outlined"
              color={option.color}
              disabled={blank.length === 0}
              sx={buttonSx}
              onClick={() => apply(blank, { outcome: option.outcome, overdue: false }, `${option.label}: ${rows(blank.length)}.`)}
            >
              {option.label}
            </Button>
          ))}
          {allowOverdue && (
            <Button
              size="small"
              variant="outlined"
              color="warning"
              disabled={reportable.length === 0}
              sx={buttonSx}
              onClick={() => apply(reportable, { outcome: '', overdue: true }, `Atrasadas: ${rows(reportable.length)}.`)}
            >
              Atrasadas
            </Button>
          )}
          <Button
            size="small"
            variant="text"
            disabled={stated.length === 0}
            sx={buttonSx}
            onClick={() => apply(stated, emptyBirthValue(), `Sin parir aún: ${rows(stated.length)}.`)}
          >
            Limpiar ({stated.length})
          </Button>
        </Stack>
      </Box>

      <Box sx={lineSx}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: unsexed.length > 0 ? 'text.primary' : 'text.disabled' }}>
          {unsexed.length > 0 ? `Sexo de ${calves(unsexed.length)} sin cargar:` : 'Sin crías vivas a las que les falte el sexo'}
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {SEXES.map(({ label, sex }) => (
            <Button
              key={sex}
              size="small"
              variant="outlined"
              disabled={unsexed.length === 0}
              sx={buttonSx}
              onClick={() => apply(unsexed, { calfSex: sex }, `${label}: ${calves(unsexed.length)}.`)}
            >
              {label}
            </Button>
          ))}
        </Stack>
      </Box>
    </Paper>
  );
};

export default BirthBulkBar;
