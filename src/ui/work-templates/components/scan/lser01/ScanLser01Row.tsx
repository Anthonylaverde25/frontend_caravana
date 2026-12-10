import React from 'react';
import { IconButton, MenuItem, TableCell, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import type { Lser01SheetBatch } from '../../../templates/lser01/useLser01Order';
import { Lser01Error, WorkTemplateScanRow } from '../types';

/** Codes the server raises about the batch written on the line, not about the tag. */
const BATCH_CODES = ['BATCH_NOT_IN_ORDER'];

interface ScanLser01RowProps {
  index: number;
  rowId: string;
  row: WorkTemplateScanRow;
  batches: Lser01SheetBatch[];
  errors: Lser01Error[];
  edited: boolean;
  onChange: (field: keyof WorkTemplateScanRow, value: string) => void;
  onDelete: () => void;
}

/**
 * One female of an LSER-01 sheet: her tag, the batch written next to her (one of the order's, or
 * what was read when it is none) and the notes. The server's objections ring the cell they refer to.
 */
export const ScanLser01Row: React.FC<ScanLser01RowProps> = ({ index, rowId, row, batches, errors, edited, onChange, onDelete }) => {
  const { theme, cellSx, inputSx, indexSx, zebraBg, errorRing } = useGridCellStyles();
  const live = edited ? [] : errors;
  const batchError = live.some((e) => BATCH_CODES.includes(e.code));
  const tagError = live.some((e) => !BATCH_CODES.includes(e.code));
  const written = (row.lote_id ?? '').trim();
  const known = batches.some((b) => String(b.id) === written);

  return (
    <TableRow data-scan-row-id={rowId} sx={{ '&:nth-of-type(even)': { bgcolor: zebraBg } }}>
      <TableCell sx={indexSx}>{index + 1}</TableCell>
      <TableCell sx={{ ...cellSx, ...(tagError ? errorRing : {}) }}>
        <TextField
          fullWidth
          variant="outlined"
          value={row.caravana}
          onChange={(e) => onChange('caravana', e.target.value)}
          sx={{ ...inputSx, '& input': { fontFamily: 'monospace', fontWeight: 800, color: 'primary.main' } }}
        />
        {edited && errors.length > 0 && (
          <Typography variant="caption" sx={{ px: 1.25, display: 'block', color: 'info.main', fontSize: '0.64rem', mt: -0.5, pb: 0.5 }}>
            Editada: se valida al reintentar
          </Typography>
        )}
      </TableCell>
      <TableCell sx={{ ...cellSx, ...(batchError ? errorRing : {}) }}>
        <TextField
          select
          fullWidth
          variant="outlined"
          value={written}
          onChange={(e) => onChange('lote_id', e.target.value)}
          SelectProps={{ displayEmpty: true }}
          sx={inputSx}
        >
          <MenuItem value="">
            <em>Sin lote</em>
          </MenuItem>
          {batches.map((b) => (
            <MenuItem key={b.id} value={String(b.id)}>
              {b.name} ({b.id})
            </MenuItem>
          ))}
          {written && !known && <MenuItem value={written}>Leído: «{written}»</MenuItem>}
        </TextField>
      </TableCell>
      <TableCell sx={cellSx}>
        <TextField fullWidth variant="outlined" value={row.observations ?? ''} onChange={(e) => onChange('observations', e.target.value)} sx={inputSx} />
      </TableCell>
      <SheetGridStatusCell
        error={live.length > 0 ? live.map((e) => e.message).join(' ') : undefined}
        warning={written && !known ? `El lote «${written}» no es de esta orden.` : undefined}
        keepChildren
      >
        <Tooltip title="Quitar fila">
          <IconButton size="small" onClick={onDelete} sx={{ color: 'text.disabled', '&:hover': { color: theme.palette.error.main } }}>
            <FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
          </IconButton>
        </Tooltip>
      </SheetGridStatusCell>
    </TableRow>
  );
};

export default ScanLser01Row;
