import React, { useMemo, useState } from 'react';
import { Box, Button, Chip, Stack, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid, { type SheetGridHeight } from '@/components/sheet-grid/SheetGrid';
import { type PaternitySireOption, usePaternitySireOptions } from '@/features/paternity/hooks/usePendingPaternities';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import BirthBulkBar from './BirthBulkBar';
import BirthRollGridBody from './BirthRollGridBody';
import WeighLaterBar from '@/ui/milestone-weighings/components/WeighLaterBar';
import type { BirthCellError, BirthRollFemale } from '@/core/birth-orders/domain/entities/BirthRoll';
import type { BirthRollState } from './useBirthRollState';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface BirthRollGridProps {
  females: BirthRollFemale[];
  state: BirthRollState;
  errors: Record<number, BirthCellError[]>;
  maxHeight?: SheetGridHeight;
  /** An order offers "No parió en fecha" (N); a registration, which leaves nothing open, does not. */
  allowOverdue?: boolean;
  /** The screen asks the round date itself, next to the order data: the grid does not repeat it. */
  externalRoundDate?: boolean;
  /** Several batches on one sheet: the rows are grouped by the female's current batch. */
  grouped?: boolean;
}

const NO_MALES: PaternitySireOption[] = [];

const today = (): string => new Date().toISOString().slice(0, 10);

const COLUMNS: { label: string; minWidth: number }[] = [
  { label: 'Resultado', minWidth: 190 },
  { label: 'Caravana cría (opcional)', minWidth: 160 },
  { label: 'Sexo', minWidth: 100 },
  { label: 'Peso (kg)', minWidth: 90 },
  { label: 'Se pesa después', minWidth: 110 },
  { label: 'Raza', minWidth: 140 },
  { label: 'Pelaje', minWidth: 140 },
  { label: 'Dientes', minWidth: 70 },
  { label: 'Padre (opcional)', minWidth: 190 },
  { label: 'Fecha', minWidth: 140 },
  { label: 'Observaciones', minWidth: 180 }
];

/**
 * The calving grid: one row per pregnant female and what the round found. Shared by "Registrar
 * partos" and "Ejecutar orden", so both ask the same thing the same way. The sire is optional and
 * never printed on paper; the teeth start at 0.
 */
export const BirthRollGrid: React.FC<BirthRollGridProps> = ({
  females,
  state,
  errors,
  maxHeight = 'calc(var(--page-height, 100vh) - 360px)',
  allowOverdue = false,
  externalRoundDate = false,
  grouped = false
}) => {
  const { headSx: head } = useGridCellStyles();
  const { data: males = NO_MALES } = usePaternitySireOptions();
  const { data: breeds = [] } = useBreeds();
  const [roundDate, setRoundDate] = useState(today());

  const breedOptions = useMemo(() => breeds.map((b) => ({ id: Number(b.id), name: b.name, colors: b.colors ?? [] })), [breeds]);
  const missingDates = state.resolved.filter((f) => !state.valueOf(f.caravanId).birthDate).length;
  const problemsText =
    state.problems.length > 0
      ? `${state.problems.slice(0, 6).join(' ')}${state.problems.length > 6 ? ` Y ${state.problems.length - 6} más.` : ''}`
      : '';

  return (
    <Stack spacing={1.5}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} justifyContent="space-between">
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" color="success" variant="outlined" label={`${state.counts.LIVE} parto(s)`} sx={{ fontWeight: 600 }} />
          <Chip size="small" color="error" variant="outlined" label={`${state.counts.STILLBORN} nació(eron) muerto(s)`} sx={{ fontWeight: 600 }} />
          <Chip size="small" color="warning" variant="outlined" label={`${state.counts.PERINATAL_DEATH} murió(eron) al pie`} sx={{ fontWeight: 600 }} />
          {allowOverdue && (
            <Chip size="small" color="warning" variant="outlined" label={`${state.counts.OVERDUE} parto(s) vencido(s)`} sx={{ fontWeight: 600 }} />
          )}
          <Chip size="small" variant="outlined" label={`${state.unresolved} sin parir aún`} sx={{ fontWeight: 600 }} />
        </Stack>
        {!externalRoundDate && (
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              size="small"
              type="date"
              label="Fecha de la recorrida"
              value={roundDate}
              onChange={(e) => setRoundDate(e.target.value)}
              inputProps={{ max: today() }}
              InputLabelProps={{ shrink: true }}
            />
            <Button
              size="small"
              variant="outlined"
              disabled={missingDates === 0 || !roundDate}
              onClick={() => state.fillMissingDates(roundDate)}
              sx={{ textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              Usarla en {missingDates} fila(s) sin fecha
            </Button>
          </Stack>
        )}
      </Stack>

      {females.length > 0 && <BirthBulkBar females={females} state={state} allowOverdue={allowOverdue} />}

      <WeighLaterBar
        milestone="BIRTH"
        missing={state.weights.missingIds.length}
        weighLater={state.weights.weighLater}
        onMarkMissing={() => state.markWeighLater(state.weights.missingIds)}
        incident={state.incident}
        onIncidentChange={state.setIncident}
      />

      <SheetGrid minWidth={1660} maxHeight={maxHeight}>
        <TableHead>
          <TableRow>
            <TableCell align="center" sx={{ ...head, width: 40 }}>
              #
            </TableCell>
            <TableCell sx={{ ...head, minWidth: 220 }}>Vientre</TableCell>
            {COLUMNS.map((column) => (
              <TableCell key={column.label} sx={{ ...head, minWidth: column.minWidth }}>
                {column.label}
              </TableCell>
            ))}
            <TableCell sx={{ ...head, width: 48, borderRight: 0 }} />
          </TableRow>
        </TableHead>
        <BirthRollGridBody
          females={females}
          state={state}
          errors={errors}
          breeds={breedOptions}
          males={males}
          allowOverdue={allowOverdue}
          grouped={grouped}
          columnCount={COLUMNS.length + 3}
        />
      </SheetGrid>

      <Typography variant="caption" color="text.secondary">
        Nació muerto (NM): el ternero nació sin vida, se imputa a la madre. Murió al pie (M): nació vivo y murió poco después, se
        imputa al ternero. El aborto se registra en Monitoreo Gestacional. Padre opcional: si lo dejás vacío se usa el padre confirmado
        en el tacto; si no hay uno confirmado, la cría queda en Paternidad pendiente. La cría nace en el lote de su madre.
      </Typography>

      {/* A slot of fixed height, always there: the notice coming and going must never move the rows
          under the operator's pointer (a click landing on the next female is a silent load error). */}
      <Tooltip title={problemsText} placement="top-start" disableHoverListener={problemsText === ''}>
        <Box
          role="status"
          aria-live="polite"
          sx={{
            height: 36,
            px: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderRadius: '6px',
            bgcolor: (theme) => alpha(theme.palette.info.main, 0.1),
            color: (theme) => (theme.palette.mode === 'dark' ? theme.palette.info.light : theme.palette.info.dark),
            visibility: problemsText ? 'visible' : 'hidden'
          }}
        >
          <FuseSvgIcon size={18}>heroicons-outline:information-circle</FuseSvgIcon>
          <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>
            {problemsText || ' '}
          </Typography>
        </Box>
      </Tooltip>
    </Stack>
  );
};

export default BirthRollGrid;
