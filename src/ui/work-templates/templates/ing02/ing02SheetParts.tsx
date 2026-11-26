import React from 'react';
import { TableCell, TableRow } from '@mui/material';

/**
 * The grids of the ING-02: black borders and lines of ~8 mm, high enough for handwriting that does
 * not touch the borders (what the scan reads best). Black and white first: what is fixed or not to
 * fill is greyed, never told by colour alone.
 */
export const gridSx = {
	borderCollapse: 'collapse',
	width: '100%',
	mb: 1,
	'& .MuiTableCell-root': {
		border: '1px solid #000',
		padding: '2px 6px',
		fontSize: '0.7rem',
		color: '#000',
		height: 30,
		boxSizing: 'border-box'
	}
} as const;

export const headRowSx = {
	backgroundColor: '#f0f0f0',
	'& .MuiTableCell-root': { fontWeight: 800, textTransform: 'uppercase', fontSize: '0.56rem', height: '22px !important' }
} as const;

export const valueCellSx = { fontWeight: 700, fontFamily: 'monospace', whiteSpace: 'nowrap' } as const;

/** A cell that does not apply to its line, or that the order fixes: greyed, not left blank. */
export const mutedCellSx = { color: '#555 !important', backgroundColor: '#eceff3', fontWeight: 600 } as const;

/** The name of a grid, in the black band the sheets use for what the scan reads first. */
export const GridTitle: React.FC<{ colSpan: number; children: React.ReactNode }> = ({ colSpan, children }) => (
	<TableRow>
		<TableCell
			colSpan={colSpan}
			sx={{
				backgroundColor: '#000',
				color: '#fff !important',
				fontWeight: 900,
				fontSize: '0.58rem !important',
				letterSpacing: '0.5px',
				textTransform: 'uppercase',
				height: '18px !important'
			}}
		>
			{children}
		</TableCell>
	</TableRow>
);

/** A one-line hint under a grid's title on the blank sheet: what to write and what to leave. */
export const GridHint: React.FC<{ colSpan: number; children: React.ReactNode }> = ({ colSpan, children }) => (
	<TableRow>
		<TableCell colSpan={colSpan} sx={{ fontSize: '0.6rem !important', fontWeight: 500, height: '20px !important', color: '#222 !important' }}>
			{children}
		</TableCell>
	</TableRow>
);

/** "☒ M ☐ H ☐ Mixto": the boxes to mark, with the declared one already marked. */
export const boxes = (options: { key: string; label: string }[], marked: string | null): string =>
	options.map((option) => `${marked === option.key ? '☒' : '☐'} ${option.label}`).join('   ');
