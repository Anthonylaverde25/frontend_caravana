import React from 'react';
import { Button, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Lser01SheetBatch } from '../../../templates/lser01/useLser01Order';
import { Lser01Error, WorkTemplateScanRow } from '../types';
import ScanLser01Row from './ScanLser01Row';

interface ScanLser01TableProps {
  rows: WorkTemplateScanRow[];
  /** The batches of the order: the values the «Lote» column takes. */
  batches: Lser01SheetBatch[];
  onRowChange: (index: number, field: keyof WorkTemplateScanRow, value: unknown) => void;
  onDeleteRow: (index: number) => void;
  onAddRow?: () => void;
  /** Row errors keyed by row id; with `onlyWithErrors` only those rows are listed. */
  rowErrorsById?: Record<string, Lser01Error[]>;
  editedRowIds?: Set<string>;
  onlyWithErrors?: boolean;
  rowKey: (row: WorkTemplateScanRow, index: number) => string;
}

/** The females read on an LSER-01 sheet, each with the batch written next to her (Potreros 2.8). */
export const ScanLser01Table: React.FC<ScanLser01TableProps> = ({
  rows,
  batches,
  onRowChange,
  onDeleteRow,
  onAddRow,
  rowErrorsById = {},
  editedRowIds = new Set(),
  onlyWithErrors = false,
  rowKey,
}) => {
  const { headSx, indexSx } = useGridCellStyles();
  const visible = rows
    .map((row, index) => ({ row, index, key: rowKey(row, index) }))
    .filter(({ key }) => !onlyWithErrors || rowErrorsById[key]);

  return (
    <>
      <SheetGrid minWidth={760} maxHeight="calc(var(--page-height, 100vh) - 360px)">
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...indexSx, fontWeight: 600 }}>#</TableCell>
            <TableCell sx={{ ...headSx, minWidth: 200 }}>Caravana</TableCell>
            <TableCell sx={{ ...headSx, minWidth: 220 }}>Lote</TableCell>
            <TableCell sx={{ ...headSx, minWidth: 240 }}>Observaciones</TableCell>
            <TableCell sx={{ ...headSx, width: 48, borderRight: 0 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {visible.length === 0 && (
            <SheetGridEmptyRow colSpan={5}>{onlyWithErrors ? 'No quedan filas con errores.' : 'Sin vientres cargados.'}</SheetGridEmptyRow>
          )}
          {visible.map(({ row, index, key }) => (
            <ScanLser01Row
              key={key}
              index={index}
              rowId={key}
              row={row}
              batches={batches}
              errors={rowErrorsById[key] ?? []}
              edited={editedRowIds.has(key)}
              onChange={(field, value) => onRowChange(index, field, value)}
              onDelete={() => onDeleteRow(index)}
            />
          ))}
        </TableBody>
      </SheetGrid>

      {onAddRow && (
        <Button startIcon={<AddIcon />} onClick={onAddRow} size="small" sx={{ mt: 1.5, textTransform: 'none', fontWeight: 600 }}>
          Agregar vientre
        </Button>
      )}
    </>
  );
};

export default ScanLser01Table;
