import { useMemo, useState } from 'react';
import { Box, Divider, ListSubheader, MenuItem, TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaternityCandidate, PaternitySireOption } from '@/features/paternity/hooks/usePendingPaternities';
import { stayText } from '@/core/service-orders/domain/rules/sireCandidates';
import { type ConceptionWindow, canSire, castrationHint } from '@/features/paternity/sireEligibility';

export type MaleOption = PaternitySireOption;

interface PaternitySireCellProps {
  calfId: number;
  window: ConceptionWindow;
  candidates: PaternityCandidate[];
  males: MaleOption[];
  fatherId: number | null;
  semenSireId: number | null;
  error: boolean;
  onChange: (patch: { father_id: number | null; semen_sire_id: number | null }) => void;
}

const DATE_HINT: Record<'true' | 'false' | 'null', { label: string; color: string }> = {
  true: { label: 'compatible por fecha', color: 'success.main' },
  false: { label: 'fuera de fecha', color: 'warning.main' },
  null: { label: 'sin fecha de estadía', color: 'text.secondary' },
};

const hintSx = { ml: 1, fontSize: 'min', fontWeight: 600 } as const;

/** «01/08/2026 al 04/08/2026 · SO-2026-014»: when he was with the mother, and the order when it is another. */
const stayHint = (c: PaternityCandidate): string | null => {
  if (!c.joined_at && !c.retired_at) return null;
  return `${stayText(c.joined_at, c.retired_at)}${c.order_code ? ` · ${c.order_code}` : ''}${c.loose ? ' · sin ser del servicio' : ''}`;
};

const candidateKey = (c: PaternityCandidate): string =>
  c.type === 'semen_sire' || c.semen_sire_id != null ? `semen:${c.semen_sire_id}` : `caravan:${c.id}`;

const encodeValue = (fatherId: number | null, semenSireId: number | null): string =>
  semenSireId !== null ? `semen:${semenSireId}` : fatherId !== null ? `caravan:${fatherId}` : '';

/**
 * The sire of a calf: empty until the user picks one. The bulls or semen sires from the mother's
 * service come first, each with whether his stay or insemination crossed the estimated conception.
 * "Otros machos" offers only the males that could sire it: never the calf itself, a calf, or one
 * castrated or too young at its conception. One castrated since then is offered with that mark, so
 * the choice is informed. Those items are built only while the menu is open (plus the one already
 * chosen), so a sheet of many calves does not render the whole male list once per row.
 */
export default function PaternitySireCell({
  calfId,
  window,
  candidates,
  males,
  fatherId,
  semenSireId,
  error,
  onChange,
}: PaternitySireCellProps) {
  const { cellSx, inputSx } = useGridCellStyles();
  const [open, setOpen] = useState(false);
  const malesById = useMemo(() => new Map(males.map((male) => [male.id, male])), [males]);
  const others = useMemo(() => {
    const candidateCaravanIds = new Set(candidates.map((candidate) => candidate.id).filter((id): id is number => id !== null));
    return males.filter((male) => male.id !== calfId && !candidateCaravanIds.has(male.id) && canSire(male, window));
  }, [calfId, window, candidates, males]);
  const shownOthers = open ? others : others.filter((male) => male.id === fatherId);
  const selectedKey = encodeValue(fatherId, semenSireId);
  const label = (key: string) => {
    const byCandidate = candidates.find((c) => candidateKey(c) === key);
    if (byCandidate) return byCandidate.identification;
    if (key.startsWith('caravan:')) {
      const id = Number(key.slice(8));
      return malesById.get(id)?.identification ?? `#${id}`;
    }
    return key;
  };
  const handleSelect = (raw: string) => {
    if (raw === '') {
      onChange({ father_id: null, semen_sire_id: null });
    } else if (raw.startsWith('semen:')) {
      onChange({ father_id: null, semen_sire_id: Number(raw.slice(6)) });
    } else if (raw.startsWith('caravan:')) {
      onChange({ father_id: Number(raw.slice(8)), semen_sire_id: null });
    }
  };

  return (
    <TableCell sx={cellSx}>
      <TextField
        select
        fullWidth
        error={error}
        value={selectedKey}
        onChange={(e) => handleSelect(e.target.value)}
        SelectProps={{
          open,
          onOpen: () => setOpen(true),
          onClose: () => setOpen(false),
          displayEmpty: true,
          renderValue: (v) => (v === '' ? <em>Sin confirmar</em> : label(String(v))),
        }}
        sx={inputSx}
      >
        <MenuItem value="">
          <em>Sin confirmar</em>
        </MenuItem>
        {candidates.length > 0 && <ListSubheader>Padres del servicio</ListSubheader>}
        {candidates.map((candidate) => {
          const key = candidateKey(candidate);
          const isSemen = candidate.type === 'semen_sire' || candidate.semen_sire_id != null;
          const hint = DATE_HINT[String(candidate.compatible_by_date) as 'true' | 'false' | 'null'];
          const castration = candidate.id !== null ? castrationHint(malesById.get(candidate.id), window) : null;
          return (
            <MenuItem key={key} value={key} sx={{ whiteSpace: 'normal', flexWrap: 'wrap' }}>
              {candidate.identification}
              {isSemen && (
                <Box component="span" sx={{ ...hintSx, color: 'info.main' }}>
                  · Semen IA
                </Box>
              )}
              <Box component="span" sx={{ ...hintSx, color: hint.color }}>
                · {hint.label}
              </Box>
              {stayHint(candidate) && (
                <Box component="span" sx={{ ...hintSx, fontWeight: 400, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                  · {stayHint(candidate)}
                </Box>
              )}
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
            <MenuItem key={`caravan:${male.id}`} value={`caravan:${male.id}`}>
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
