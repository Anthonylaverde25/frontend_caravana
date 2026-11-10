import { useMemo, useState } from 'react';
import { Box, Divider, ListSubheader, MenuItem, TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaternityCandidate, PaternitySireOption } from '@/features/paternity/hooks/usePendingPaternities';
import { type ConceptionWindow, canSire, castrationHint } from '@/features/paternity/sireEligibility';

export type MaleOption = PaternitySireOption;

interface PaternitySireCellProps {
  calfId: number;
  window: ConceptionWindow;
  candidates: PaternityCandidate[];
  males: MaleOption[];
  value: number | null;
  error: boolean;
  onChange: (fatherId: number | null) => void;
}

const DATE_HINT: Record<'true' | 'false' | 'null', { label: string; color: string }> = {
  true: { label: 'compatible por fecha', color: 'success.main' },
  false: { label: 'fuera de fecha', color: 'warning.main' },
  null: { label: 'sin fecha de estadía', color: 'text.secondary' },
};

const hintSx = { ml: 1, fontSize: '0.72rem', fontWeight: 600 } as const;

/**
 * The sire of a calf: empty until the user picks one. The bulls that were with the mother come
 * first, each with whether his stay crossed the estimated conception. "Otros machos" offers only
 * the males that could sire it: never the calf itself, a calf, or one castrated or too young at
 * its conception. One castrated since then is offered with that mark, so the choice is informed.
 * Those items are built only while the menu is open (plus the one already chosen), so a sheet of
 * many calves does not render the whole male list once per row.
 */
export default function PaternitySireCell({ calfId, window, candidates, males, value, error, onChange }: PaternitySireCellProps) {
  const { cellSx, inputSx } = useGridCellStyles();
  const [open, setOpen] = useState(false);
  const malesById = useMemo(() => new Map(males.map((male) => [male.id, male])), [males]);
  const others = useMemo(() => {
    const candidateIds = new Set(candidates.map((candidate) => candidate.id));
    return males.filter((male) => male.id !== calfId && !candidateIds.has(male.id) && canSire(male, window));
  }, [calfId, window, candidates, males]);
  const shownOthers = open ? others : others.filter((male) => male.id === value);
  const label = (id: number) =>
    candidates.find((c) => c.id === id)?.identification ?? malesById.get(id)?.identification ?? `#${id}`;

  return (
    <TableCell sx={cellSx}>
      <TextField
        select
        fullWidth
        error={error}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        SelectProps={{
          open,
          onOpen: () => setOpen(true),
          onClose: () => setOpen(false),
          displayEmpty: true,
          renderValue: (v) => (v === '' ? <em>Sin confirmar</em> : label(Number(v))),
        }}
        sx={inputSx}
      >
        <MenuItem value="">
          <em>Sin confirmar</em>
        </MenuItem>
        {candidates.length > 0 && <ListSubheader>Toros del servicio</ListSubheader>}
        {candidates.map((candidate) => {
          const hint = DATE_HINT[String(candidate.compatible_by_date) as 'true' | 'false' | 'null'];
          const castration = castrationHint(malesById.get(candidate.id), window);
          return (
            <MenuItem key={candidate.id} value={candidate.id}>
              {candidate.identification}
              <Box component="span" sx={{ ...hintSx, color: hint.color }}>
                · {hint.label}
              </Box>
              {castration && (
                <Box component="span" sx={{ ...hintSx, color: 'warning.main' }}>
                  · {castration}
                </Box>
              )}
            </MenuItem>
          );
        })}
        {candidates.length > 0 && shownOthers.length > 0 && <Divider />}
        {shownOthers.length > 0 && <ListSubheader>Otros machos</ListSubheader>}
        {shownOthers.map((male) => {
          const castration = castrationHint(male, window);
          return (
            <MenuItem key={male.id} value={male.id}>
              {male.identification}
              {castration && (
                <Box component="span" sx={{ ...hintSx, color: 'warning.main' }}>
                  · {castration}
                </Box>
              )}
            </MenuItem>
          );
        })}
      </TextField>
    </TableCell>
  );
}
