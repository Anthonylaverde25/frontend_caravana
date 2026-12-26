import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, Drawer, IconButton, Stack, type Theme, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { SexComposition } from '@/features/entry-orders/types';
import { DestinationRule, DistributionLine, uncovered } from '@/core/entry-orders/domain/rules/destinationCoverage';
import DistributionLineRow from './DistributionLineRow';
import DistributionSummary from './DistributionSummary';
import { type LineSplit, splitOfRules, splitOptionsOf, summaryOf } from './lineSplit';

const softDivider = (theme: Theme) => alpha(theme.palette.text.primary, 0.06);
const softCardBorder = (theme: Theme) => alpha(theme.palette.text.primary, 0.09);

interface DistributeDestinationsDialogProps {
  open: boolean;
  lines: DistributionLine[];
  composition: SexComposition | null | undefined;
  rules: DestinationRule[];
  batches: Batch[];
  /** Names of the batches the rules already point to, for one that is not in `batches`. */
  batchNames?: Record<number, string>;
  /** A note on top, such as what a change of an order in course does. */
  note?: string;
  /** Something to ask under the lines, such as the transit batch's name. */
  footer?: (pending: DestinationRule[]) => React.ReactNode;
  applyLabel?: string;
  isPending?: boolean;
  onClose: () => void;
  onApply: (rules: DestinationRule[]) => void;
}

/**
 * "Distribuir": right-side drawer where the animals of each category line are assigned — the whole
 * line to one batch, or split by sex, by breed, or by both, each group to its own. Beside the
 * lines, "Así queda" reads it the other way: each batch and what it receives. What is left on
 * "Asignar después" goes to the transit batch. Holds the rules while open and hands them back on
 * "Aplicar"; the caller decides what applying means (the form, or the order in course).
 */
export const DistributeDestinationsDialog: React.FC<DistributeDestinationsDialogProps> = ({
  open,
  lines,
  composition,
  rules,
  batches,
  batchNames = {},
  note,
  footer,
  applyLabel = 'Aplicar',
  isPending = false,
  onClose,
  onApply
}) => {
  const [draft, setDraft] = useState<DestinationRule[]>(rules);
  // How each line is split, chosen before its groups have a batch.
  const [splits, setSplits] = useState<Record<number, LineSplit>>({});

  // Each opening starts from the rules as they are; while open, only the user changes them.
  useEffect(() => {
    if (open) {
      setDraft(rules);
      setSplits(Object.fromEntries(lines.map((line) => [line.position, splitOfRules(rules.filter((r) => r.category_position === line.position))])));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const splitOf = (line: DistributionLine): LineSplit => {
    const split = splits[line.position] ?? 'NONE';

    return splitOptionsOf(line, composition).includes(split) ? split : 'NONE';
  };
  const left = useMemo(() => uncovered(lines, composition, draft), [lines, composition, draft]);
  const shown = Object.fromEntries(lines.map((line) => [line.position, splitOf(line)]));
  const summary = summaryOf(lines, draft, shown);
  const bySex = Object.values(shown).some((s) => s === 'SEX' || s === 'BREED_SEX');
  const byBreed = Object.values(shown).some((s) => s === 'BREED' || s === 'BREED_SEX');
  const nameOf = (id: number) => batches.find((b) => b.id === id)?.name ?? batchNames[id] ?? `Lote #${id}`;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={isPending ? undefined : onClose}
      // Same layer as MUI dialogs: sits above CreateExternalBatchDialog while letting picker dialogs open on top.
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
      PaperProps={{
        sx: { width: { xs: '100%', sm: 620, md: 'min(860px, 94vw)' }, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', bgcolor: 'background.paper' }
      }}
    >
      <Box sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, borderBottom: 1, borderColor: softDivider, flexShrink: 0 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.1),
              color: 'primary.main',
              flexShrink: 0
            }}
          >
            <FuseSvgIcon size={20}>heroicons-outline:arrows-pointing-out</FuseSvgIcon>
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary', lineHeight: 1.25 }}>
                Distribuir la tropa
              </Typography>
              {lines.length > 0 && (
                <Chip
                  label={`${lines.length} ${lines.length === 1 ? 'categoría' : 'categorías'}`}
                  size="small"
                  variant="outlined"
                  sx={{ height: 22, fontSize: 'min', fontWeight: 600, borderRadius: '6px' }}
                />
              )}
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
              Cada caravana entra al lote de su categoría, raza y sexo.
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={onClose} size="small" disabled={isPending} aria-label="Cerrar distribución" sx={{ color: 'primary.main' }}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Box>

      <Box sx={{ flex: '1 1 auto', minHeight: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 280px' }, overflowY: { xs: 'auto', md: 'hidden' } }}>
        <Box sx={{ p: { xs: 2, sm: 3 }, overflowY: { md: 'auto' }, minHeight: 0 }}>
          <Stack spacing={2}>
            {note && (
              <Alert severity="info" sx={{ fontSize: 'support', py: 0.5, borderRadius: '8px' }}>
                {note}
              </Alert>
            )}

            {lines.length === 0 ? (
              <Box sx={{ p: 4, borderRadius: '10px', border: '1px dashed', borderColor: softCardBorder, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <FuseSvgIcon size={26} sx={{ color: 'text.disabled' }}>heroicons-outline:rectangle-stack</FuseSvgIcon>
                <Typography variant="body2" color="text.secondary">
                  Declará las categorías de la tropa para distribuirla.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {lines.map((line) => (
                  <Box
                    key={line.position}
                    sx={{
                      p: 2,
                      border: 1,
                      borderColor: softCardBorder,
                      borderRadius: '10px',
                      bgcolor: 'background.paper',
                      transition: 'border-color 140ms ease',
                      '&:hover': { borderColor: (theme) => alpha(theme.palette.primary.main, 0.35) }
                    }}
                  >
                    <DistributionLineRow
                      line={line}
                      composition={composition}
                      rules={draft.filter((r) => r.category_position === line.position)}
                      batches={batches}
                      batchNames={batchNames}
                      split={splitOf(line)}
                      onSplitChange={(split) => setSplits((prev) => ({ ...prev, [line.position]: split }))}
                      onChange={(lineRules) => setDraft((prev) => [...prev.filter((r) => r.category_position !== line.position), ...lineRules])}
                    />
                  </Box>
                ))}
              </Stack>
            )}

            {(bySex || byBreed || left.length > 0) && (
              <Box sx={{ p: 1.5, px: 2, borderRadius: '8px', bgcolor: 'action.hover', display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
                <FuseSvgIcon size={16} sx={{ color: 'text.secondary', flexShrink: 0, mt: 0.15 }}>heroicons-outline:information-circle</FuseSvgIcon>
                <Stack spacing={0.5}>
                  {bySex && (
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                      Cuántos machos y cuántas hembras trae cada categoría se sabe al recibir: cada caravana va al lote de su sexo.
                    </Typography>
                  )}
                  {byBreed && (
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                      Por raza, cada caravana va al lote de la raza que se le cargue; si llega sin raza o con otra, entra a tránsito.
                    </Typography>
                  )}
                  {left.length > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                      Lo que queda en «Asignar después» entra a un lote de tránsito y se asigna a un lote propio más tarde.
                    </Typography>
                  )}
                </Stack>
              </Box>
            )}

            {footer?.(draft)}
          </Stack>
        </Box>

        <Box
          sx={{
            position: 'relative',
            p: { xs: 2, sm: 3 },
            pl: { md: 2.5 },
            borderTop: { xs: 1, md: 0 },
            borderColor: softDivider,
            overflowY: { md: 'auto' },
            minHeight: 0,
            '&::before': {
              content: { xs: 'none', md: '""' },
              position: 'absolute',
              left: 0,
              top: 24,
              bottom: 24,
              width: '1px',
              bgcolor: softDivider
            }
          }}
        >
          <DistributionSummary entries={summary} nameOf={nameOf} variant="cards" />
        </Box>
      </Box>

      <Box sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: softDivider, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
        <Button onClick={onClose} disabled={isPending} variant="text" sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          onClick={() => onApply(draft)}
          disabled={isPending}
          variant="contained"
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
        >
          {isPending ? 'Guardando...' : applyLabel}
        </Button>
      </Box>
    </Drawer>
  );
};

export default DistributeDestinationsDialog;
