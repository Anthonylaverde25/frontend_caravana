import React from 'react';
import { Box, Checkbox, IconButton, MenuItem, TableCell, TableRow, TextField, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { ARRIVAL_FINDINGS, type ArrivalFindingCode } from '@/features/entry-orders/types';
import { lineOfRow } from '@/core/entry-orders/domain/rules/receptionDestinations';
import { breedPatchOf, troopChoicesOf } from '@/core/entry-orders/domain/rules/troopChoices';
import type { ReceptionDestination } from './useReceptionDestination';
import type { ReceptionRow, ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';
import type { ReceptionRows } from './useReceptionRows';

interface FullReceptionRowProps {
  row: ReceptionRow;
  index: number;
  draft: ReceptionRows;
  troop: ReceptionTroopContext;
  /** The category average a row takes when it has no weight of its own: shown in grey. */
  averageOf?: (row: ReceptionRow) => number | null;
  /** Where the caravan goes: the "Lote" cell, chosen here when distributing by animal. */
  lot?: ReceptionDestination;
}

type Choice = { fixed: string } | { options: { value: string | number; label: string }[] };

/** What a weight cannot be: the server refuses it too (more than 2000 kg, or nothing). */
const MAX_WEIGHT_KG = 2000;
const impossibleWeight = (value: string) => value.trim() !== '' && (Number(value) <= 0 || Number(value) > MAX_WEIGHT_KG);

/**
 * Moves the cursor to the same number cell of another row (weight, body condition), the way Enter
 * and the arrows do in a spreadsheet: a number is never stepped by the arrows, and the next weight
 * is never written after the last one.
 */
const focusNumberOf = (field: 'weight' | 'body_condition', index: number) => {
  const target = document.querySelector<HTMLInputElement>(`[data-full-reception-${field}="${index}"]`);

  if (target) {
    target.focus();
    target.select();
  }
};

/**
 * Moves the cursor to the caravan cell of another row, the way Enter does in a spreadsheet. The
 * next row is usually there already, so it moves at once: a reader that types like a keyboard
 * sends the next caravan right after Enter, and waiting a tick would write it into this cell. Only
 * a row still being created waits for the render.
 */
const focusTagOf = (index: number) => {
  const next = document.querySelector<HTMLInputElement>(`[data-full-reception-tag="${index}"]`);

  if (next) next.focus();
  else window.setTimeout(() => document.querySelector<HTMLInputElement>(`[data-full-reception-tag="${index}"]`)?.focus(), 0);
};

/**
 * One animal of the full-screen reception, a row of a spreadsheet like the PAR-01 review: its
 * caravan, sex, category, breed, coat, weight, body condition and the boxes of what it came off the
 * truck with. What the order fixes is shown grey and read-only; what it leaves open is chosen here.
 * The server's objections are drawn on the cell and told in the last column.
 */
export const FullReceptionRow: React.FC<FullReceptionRowProps> = ({ row, index, draft, troop, averageOf, lot }) => {
  const average = row.weight === '' ? (averageOf?.(row) ?? null) : null;
  const { theme, cellSx, inputSx, indexSx, zebraBg } = useGridCellStyles();
  const choices = troopChoicesOf(row, troop);
  const sent = draft.sentIndexOf(row.key);
  const errors = sent < 0 ? [] : draft.rowErrors.filter((e) => e.row === sent);
  const warning = sent < 0 ? undefined : draft.warnings.find((w) => w.row === sent);
  const marked = (field: string) => errors.some((e) => e.field === field);
  const weightImpossible = impossibleWeight(row.weight);
  const outOfRange =
    !weightImpossible &&
    row.weight !== '' &&
    ((troop.minWeight != null && Number(row.weight) < troop.minWeight) || (troop.maxWeight != null && Number(row.weight) > troop.maxWeight));
  const update = (patch: Partial<ReceptionRow>) => draft.updateRow(row.key, patch);
  // A tag line said a sex the order does not admit ("0331 M" on an order of females): told here,
  // never hidden behind the order's fixed sex. Rewriting the tag clears it.
  const plannedLot = lot?.plannedLotOf(row) ?? null;
  const saidAgainst = troop.inheritedSex != null && row.said_sex !== '' && row.said_sex !== troop.inheritedSex ? row.said_sex : null;
  const saidAgainstMessage = saidAgainst
    ? `Se escribió «${saidAgainst}», pero la orden es de ${troop.inheritedSex === 'H' ? 'hembras' : 'machos'}: así no se registra. ` +
      `Si fue un error, volvé a escribir la caravana; si llegó ${saidAgainst === 'M' ? 'un macho' : 'una hembra'}, quitá la fila y revisalo con el proveedor.`
    : undefined;

  const choiceCell = (choice: Choice, value: string | number, field: string, onPick: (value: string) => void, empty: string) =>
    'fixed' in choice ? (
      <Tooltip title="Lo fija la orden: vale para todas las caravanas" disableInteractive>
        <TextField fullWidth variant="outlined" disabled value={choice.fixed} sx={inputSx} />
      </Tooltip>
    ) : (
      <TextField
        select
        fullWidth
        variant="outlined"
        value={value === '' ? '' : String(value)}
        error={marked(field)}
        onChange={(e) => onPick(e.target.value)}
        SelectProps={{ displayEmpty: true }}
        sx={inputSx}
      >
        <MenuItem value="">
          <em>{empty}</em>
        </MenuItem>
        {choice.options.map((option) => (
          <MenuItem key={option.value} value={String(option.value)}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    );

  const toggleFinding = (code: ArrivalFindingCode, checked: boolean) =>
    update({ arrival_findings: checked ? [...row.arrival_findings, code] : row.arrival_findings.filter((f) => f !== code) });

  const numberCell = (field: 'weight' | 'body_condition', props: { min?: number; max?: number; step?: number } = {}) => (
    <TextField
      fullWidth
      variant="outlined"
      type="number"
      value={row[field]}
      // Not weighed one by one: the category average it will take, in grey.
      placeholder={field === 'weight' && average !== null ? `≈ ${average}` : undefined}
      title={field === 'weight' && average !== null ? 'Promedio de la categoría: se guarda como promedio, no como pesada' : undefined}
      error={marked(field)}
      onChange={(e) => update({ [field]: e.target.value })}
      onKeyDown={(e) => {
        const step = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;

        if (step !== 0) {
          e.preventDefault();
          focusNumberOf(field, index + step);
        }
      }}
      inputProps={{ ...props, [`data-full-reception-${field}`]: index }}
      sx={{ ...inputSx, ...(field === 'weight' && (outOfRange || weightImpossible) ? { '& .MuiInputBase-root': { ...inputSx['& .MuiInputBase-root'], boxShadow: `inset 0 0 0 2px ${theme.palette.warning.main}` } } : {}) }}
    />
  );

  return (
    <TableRow sx={{ '&:nth-of-type(even)': { bgcolor: zebraBg } }}>
      <TableCell align="center" sx={indexSx}>
        {index + 1}
      </TableCell>
      <TableCell sx={cellSx}>
        <TextField
          fullWidth
          variant="outlined"
          value={row.caravana}
          error={marked('caravana')}
          placeholder="N° de caravana"
          onChange={(e) => update({ caravana: e.target.value })}
          // A single-line input would drop the line breaks of a pasted list and glue the tags.
          onPaste={(e) => {
            const text = e.clipboardData.getData('text');

            if (/[\s,;]/.test(text.trim())) {
              e.preventDefault();
              update({ caravana: `${row.caravana} ${text}` });
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              focusTagOf(index + 1);
            }
          }}
          inputProps={{ 'data-full-reception-tag': index, style: { fontVariantNumeric: 'tabular-nums', fontWeight: 700 } }}
          sx={inputSx}
        />
      </TableCell>
      <TableCell sx={cellSx}>
        {saidAgainst ? (
          <Tooltip title={saidAgainstMessage} disableInteractive>
            <TextField
              fullWidth
              variant="outlined"
              disabled
              value={saidAgainst === 'M' ? 'Macho' : 'Hembra'}
              sx={{
                ...inputSx,
                '& .MuiInputBase-root': {
                  ...inputSx['& .MuiInputBase-root'],
                  boxShadow: `inset 0 0 0 2px ${marked('sex') ? theme.palette.error.main : theme.palette.warning.main}`
                }
              }}
            />
          </Tooltip>
        ) : (
          choiceCell(choices.sex, row.sex, 'sex', (value) => update({ sex: value as ReceptionRow['sex'] }), '—')
        )}
      </TableCell>
      <TableCell sx={cellSx}>
        {choiceCell(choices.category, row.category_position, 'category_position', (value) => update({ category_position: value === '' ? '' : Number(value) }), 'Elegí')}
      </TableCell>
      {lot && (
        // Elsewhere than the plan: an amber ring, and the plan's batch in the tooltip.
        <TableCell sx={cellSx}>
          <Tooltip title={plannedLot ? `Planificado: ${plannedLot}. Queda como desvío.` : ''} disableInteractive>
            <Box
              sx={{
                position: 'relative',
                // Drawn over the field, which would cover a ring of the cell.
                ...(plannedLot && {
                  '&::after': { content: '""', position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: `inset 0 0 0 2px ${theme.palette.warning.main}` }
                })
              }}
            >
              {lot.rowsPickLot && row.caravana.trim() !== '' ? (
                choiceCell({ options: lot.lotOptions }, String(lot.keyOfRow(row) ?? ''), 'batch_id', (value) => value !== '' && lot.setRowLot(row, value), 'Elegí')
              ) : (
                <Tooltip title={plannedLot ? '' : lot.rowsPickLot ? 'Escribí la caravana para elegir su lote' : 'Sale del destino según la categoría, la raza y el sexo'} disableInteractive>
                  <TextField fullWidth variant="outlined" disabled value={row.caravana.trim() === '' ? '' : (lot.lotOf(row) ?? '—')} sx={inputSx} />
                </Tooltip>
              )}
            </Box>
          </Tooltip>
        </TableCell>
      )}
      <TableCell sx={cellSx}>
        {choiceCell(choices.breed, 'value' in choices.breed ? choices.breed.value : '', 'breed_position', (value) => update(breedPatchOf(troop, value, lineOfRow(row, troop)?.position)), 'Sin declarar')}
      </TableCell>
      <TableCell sx={cellSx}>
        {choiceCell(choices.coat, row.breed_position, 'breed_position', (value) => update({ breed_position: value === '' ? '' : Number(value) }), 'Elegí')}
      </TableCell>
      <TableCell sx={cellSx}>{numberCell('weight')}</TableCell>
      <TableCell sx={cellSx}>{numberCell('body_condition', { min: 1, max: 5, step: 0.5 })}</TableCell>
      {ARRIVAL_FINDINGS.map((finding) => (
        <TableCell key={finding.code} align="center" sx={cellSx}>
          <Checkbox
            size="small"
            checked={row.arrival_findings.includes(finding.code)}
            onChange={(e) => toggleFinding(finding.code, e.target.checked)}
            inputProps={{ 'aria-label': `Lesión ${finding.short}: ${row.caravana || `fila ${index + 1}`}` }}
          />
        </TableCell>
      ))}
      <SheetGridStatusCell
        error={errors.length > 0 ? errors.map((e) => e.message).join(' ') : undefined}
        warning={
          saidAgainstMessage ??
          warning?.message ??
          (weightImpossible ? `Peso imposible: tiene que ser mayor a 0 y hasta ${MAX_WEIGHT_KG} kg. Revisá si se juntaron dos pesos.` : undefined) ??
          (outOfRange ? 'Peso fuera del rango de la compra' : undefined)
        }
      >
        <Tooltip title="Quitar fila">
          <IconButton size="small" onClick={() => draft.removeRow(row.key)} sx={{ color: 'text.disabled', '&:hover': { color: theme.palette.error.main } }}>
            <FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
          </IconButton>
        </Tooltip>
      </SheetGridStatusCell>
    </TableRow>
  );
};

export default FullReceptionRow;
