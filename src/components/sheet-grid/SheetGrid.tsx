import React from 'react';
import { SxProps, Table, Theme } from '@mui/material';
import ResponsiveTableContainer from './ResponsiveTableContainer';

export type SheetGridHeight = number | string | Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number | string>>;

interface SheetGridProps {
  /** Wide enough for every column: below it the grid scrolls sideways inside its own frame. */
  minWidth: number;
  maxHeight?: SheetGridHeight;
  borderless?: boolean;
  /** On a phone each row becomes a card, unless the grid already fits; a matrix asks for 'scroll'. */
  phoneLayout?: 'cards' | 'scroll';
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

/** A grid this narrow fits a phone as it is. */
const FITS_A_PHONE = 340;

/** The frame of a data grid: a thin bordered box with a sticky header and its own scroll. */
export const SheetGrid: React.FC<SheetGridProps> = ({ minWidth, maxHeight, borderless = false, phoneLayout, sx, children }) => (
  <ResponsiveTableContainer
    phoneLayout={phoneLayout ?? (minWidth <= FITS_A_PHONE ? 'scroll' : 'cards')}
    sx={{
      maxHeight,
      height: borderless ? '100%' : undefined,
      overflow: 'auto',
      border: borderless ? 'none' : '1px solid',
      borderColor: 'divider',
      borderRadius: borderless ? 0 : '4px',
      ...sx
    }}
  >
    <Table stickyHeader size="small" sx={{ borderCollapse: 'collapse', minWidth }}>
      {children}
    </Table>
  </ResponsiveTableContainer>
);

export default SheetGrid;
