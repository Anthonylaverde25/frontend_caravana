import React from 'react';
import { Box, Stack, TableCell, Typography } from '@mui/material';
import { useGridCellStyles } from './useGridCellStyles';

interface SheetGridTagCellProps {
  tag: string;
  /** One short line under the tag (category, stage, current verdict). */
  caption?: React.ReactNode;
  /** A small mark after the tag, e.g. an icon with a tooltip. */
  adornment?: React.ReactNode;
  /** An optional compact visual mark placed to the left of the tag/caption stack. */
  leading?: React.ReactNode;
  error?: boolean;
}

/** The identification cell: the ear tag in bold monospace and, below it, one caption line. */
export const SheetGridTagCell: React.FC<SheetGridTagCellProps> = ({ tag, caption, adornment, leading, error = false }) => {
  const { cellSx, errorRing } = useGridCellStyles();

  return (
    <TableCell sx={{ ...cellSx, ...(error ? errorRing : {}) }}>
      <Box className="sheet-grid-cell-content" sx={{ px: 1.25, py: 0.5, minHeight: 40, display: 'flex', alignItems: 'center', gap: 1 }}>
        {leading}
        <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'data', color: 'primary.main', lineHeight: 1.3 }}>{tag}</Typography>
            {adornment}
          </Stack>
          {caption && (
            <Typography component="div" variant="caption" noWrap sx={{ color: 'text.secondary', fontSize: 'min', lineHeight: 1.3 }}>
              {caption}
            </Typography>
          )}
        </Box>
      </Box>
    </TableCell>
  );
};

export default SheetGridTagCell;
