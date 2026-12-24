import React, { useEffect, useMemo, useState } from 'react';
import { Pagination, Stack, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import EntryOrdersTableRow from './EntryOrdersTableRow';

interface EntryOrdersTableProps {
  orders: EntryOrderSummary[];
  loading: boolean;
  emptyMessage: string;
  onOpen: (order: EntryOrderSummary) => void;
  onLoadDte: (order: EntryOrderSummary) => void;
}

const COLUMNS = 11;
const ROWS_PER_PAGE = 25;

/**
 * The entry orders register in the canonical SheetGrid style: single-row sentence-case headers,
 * uniform two-line cells and status column.
 */
export const EntryOrdersTable: React.FC<EntryOrdersTableProps> = ({ orders, loading, emptyMessage, onOpen, onLoadDte }) => {
  const { headSx, indexSx } = useGridCellStyles();
  const [page, setPage] = useState(1);

  const sorted = useMemo(
    () =>
      [...orders].sort((a, b) => {
        const byDate = (b.purchase_date ?? '').localeCompare(a.purchase_date ?? '');
        return byDate !== 0 ? byDate : b.id - a.id;
      }),
    [orders]
  );

  const pages = Math.max(1, Math.ceil(sorted.length / ROWS_PER_PAGE));

  useEffect(() => {
    setPage(1);
  }, [orders.length]);

  const visible = sorted.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);
  const pageOffset = (page - 1) * ROWS_PER_PAGE;

  return (
    <Stack spacing={2}>
      <SheetGrid minWidth={1180} maxHeight={{ xs: 560, lg: 'calc(var(--page-height, 100vh) - 330px)' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={indexSx}>#</TableCell>
            <TableCell sx={{ ...headSx, width: 100 }}>Fecha</TableCell>
            <TableCell sx={{ ...headSx, width: 175 }}>Orden</TableCell>
            <TableCell sx={headSx}>Origen</TableCell>
            <TableCell sx={headSx}>Tropa</TableCell>
            <TableCell sx={{ ...headSx, width: 170 }}>Destino</TableCell>
            <TableCell sx={{ ...headSx, width: 185 }}>Estado</TableCell>
            <TableCell sx={{ ...headSx, width: 140 }} align="right">
              Avance
            </TableCell>
            <TableCell sx={{ ...headSx, width: 140 }}>DTE</TableCell>
            <TableCell sx={{ ...headSx, width: 84 }} align="center">
              Planillas
            </TableCell>
            <TableCell sx={{ ...headSx, width: 48 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {loading && <SheetGridEmptyRow colSpan={COLUMNS}>Cargando órdenes de ingreso…</SheetGridEmptyRow>}
          {!loading && orders.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>{emptyMessage}</SheetGridEmptyRow>}
          {!loading &&
            visible.map((order, index) => (
              <EntryOrdersTableRow
                key={order.id}
                order={order}
                index={pageOffset + index}
                onOpen={() => onOpen(order)}
                onLoadDte={() => onLoadDte(order)}
              />
            ))}
        </TableBody>
      </SheetGrid>

      {pages > 1 && (
        <Pagination count={pages} page={page} onChange={(_, p) => setPage(p)} sx={{ alignSelf: 'center' }} />
      )}
    </Stack>
  );
};

export default EntryOrdersTable;
