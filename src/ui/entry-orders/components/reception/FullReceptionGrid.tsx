import React from 'react';
import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import FullReceptionRow from './FullReceptionRow';
import type { ReceptionDestination } from './useReceptionDestination';
import type { ReceptionRow, ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';
import type { ReceptionRows } from './useReceptionRows';

interface FullReceptionGridProps {
  draft: ReceptionRows;
  troop: ReceptionTroopContext;
  /** The category average a row without its own weight takes, shown in grey. */
  averageOf?: (row: ReceptionRow) => number | null;
  /** Where each caravan goes: adds the "Lote" column, chosen row by row when distributing. */
  lot?: ReceptionDestination;
}

// Every column but the caravan has its width: the caravan takes the rest.
const HEADERS: { label: string; width?: number; center?: boolean }[] = [
  { label: 'Caravana' },
  { label: 'Sexo', width: 110 },
  { label: 'Categoría', width: 150 },
  { label: 'Raza', width: 150 },
  { label: 'Pelaje', width: 140 },
  { label: 'Peso (kg)', width: 100 },
  { label: 'EC (1 a 5)', width: 90 },
  { label: 'Ojo', width: 56, center: true },
  { label: 'Oreja', width: 62, center: true },
  { label: 'Aplomo', width: 72, center: true }
];

/**
 * The animals of the full-screen reception as a spreadsheet, with the PAR-01 review's look: one row
 * per head expected from the start — like the blank lines of the ING-03 — every cell visible, the
 * data the order fixes filled in grey. Writing or pasting caravans fills the rows in order.
 */
export const FullReceptionGrid: React.FC<FullReceptionGridProps> = ({ draft, troop, averageOf, lot }) => {
  const { headSx: head } = useGridCellStyles();
  // The batch goes right after the category, which decides it.
  const headers = lot ? [...HEADERS.slice(0, 3), { label: 'Lote', width: 170 }, ...HEADERS.slice(3)] : HEADERS;

  return (
    <SheetGrid minWidth={lot ? 1270 : 1100} maxHeight={{ xs: 480, lg: 'calc(var(--page-height, 100vh) - 260px)' }}>
        <TableHead>
          <TableRow>
            <TableCell align="center" sx={{ ...head, width: 40 }}>
              #
            </TableCell>
            {headers.map((h) => (
              <TableCell key={h.label} align={h.center ? 'center' : 'left'} sx={{ ...head, ...(h.width ? { width: h.width } : { minWidth: 200 }) }}>
                {h.label}
              </TableCell>
            ))}
            <TableCell sx={{ ...head, width: 48, borderRight: 0 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {draft.rows.map((row, index) => (
            <FullReceptionRow key={row.key} row={row} index={index} draft={draft} troop={troop} averageOf={averageOf} lot={lot} />
          ))}
        </TableBody>
    </SheetGrid>
  );
};

export default FullReceptionGrid;
