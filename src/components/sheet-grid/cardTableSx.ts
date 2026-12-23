import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import type { ColumnRole, TableColumns } from './useTableColumns';

/** A row whose cells match the header one to one; group headings, notes and totals do not. */
const ROW = '& > table > :is(tbody, tfoot) > tr:not(:has(> [colspan]))';
const MERGED_ROW = '& > table > :is(tbody, tfoot) > tr:has(> [colspan])';

const ROLE_SX: Record<ColumnRole, SystemStyleObject<Theme>> = {
	hidden: { display: 'none !important' },
	leading: { gridColumn: 1, gridRow: 1, alignSelf: 'center' },
	title: { gridColumn: '2 / 4', gridRow: 1, alignSelf: 'center', fontSize: '0.95rem !important', fontWeight: 600 },
	trailing: { gridColumn: 4, gridRow: 1, alignSelf: 'center' },
	field: { gridColumn: 'span 2' },
	actions: { gridColumn: '1 / -1' }
};

/**
 * The rows of a table as cards, for a phone: the first named column is the title, its checkbox
 * goes before it, the status or the menu after it, and every other column is a labelled field in
 * two columns. The markup stays a table, so selection, sorting and inputs work the same.
 */
export function cardTableSx({ columns, hasControls }: TableColumns): SystemStyleObject<Theme> {
	const byColumn: Record<string, SystemStyleObject<Theme>> = {};

	columns.forEach(({ label, role }, index) => {
		const cell = `${ROW} > :nth-child(${index + 1})`;
		byColumn[cell] = ROLE_SX[role];

		if (role === 'field' && label) {
			byColumn[`${cell}::before`] = {
				content: JSON.stringify(label),
				display: 'block',
				mb: '2px',
				fontFamily: 'inherit',
				fontSize: '0.7rem',
				fontWeight: 500,
				lineHeight: 1.3,
				color: 'text.secondary'
			};
		}
	});

	return {
		maxHeight: 'none !important',
		height: 'auto !important',
		overflow: 'visible',
		'& > table, & > table > tbody, & > table > tfoot': {
			display: 'block',
			minWidth: '0 !important',
			width: '100%'
		},
		'& > table > thead': { display: hasControls ? 'block' : 'none' },
		'& > table > thead > tr': {
			display: 'flex',
			alignItems: 'center',
			overflowX: 'auto',
			scrollbarWidth: 'none',
			borderBottom: 1,
			borderColor: 'divider',
			bgcolor: 'action.hover'
		},
		'& > table > thead > tr > *': {
			display: 'none',
			position: 'static !important',
			flexShrink: 0,
			width: 'auto !important',
			border: '0 !important',
			bgcolor: 'transparent !important',
			whiteSpace: 'nowrap'
		},
		'& > table > thead > tr > :has(button, input, .MuiTableSortLabel-root)': { display: 'block' },
		// The header is only its controls now, so each kind says what it does.
		'& > table > thead > tr > :has(input[type="checkbox"])': { display: 'flex', alignItems: 'center' },
		'& > table > thead > tr > :has(input[type="checkbox"])::after': {
			content: '"Seleccionar todo"',
			fontWeight: 500
		},
		'& > table > thead > tr:has(> * .MuiTableSortLabel-root)::before': {
			content: '"Ordenar por"',
			flexShrink: 0,
			px: 1.5,
			fontSize: '0.74rem',
			color: 'text.secondary'
		},
		[ROW]: {
			display: 'grid',
			gridTemplateColumns: 'auto minmax(0, 1fr) minmax(0, 1fr) auto',
			height: 'auto !important',
			px: 0.75,
			py: 1,
			borderBottom: 1,
			borderColor: 'divider'
		},
		[`${ROW}:last-child`]: { borderBottom: 0 },
		[`${ROW} > *`]: {
			display: 'block',
			position: 'static !important',
			width: 'auto !important',
			minWidth: '0 !important',
			maxWidth: 'none !important',
			height: 'auto !important',
			p: '5px 6px !important',
			border: '0 !important',
			bgcolor: 'transparent',
			textAlign: 'left !important',
			whiteSpace: 'normal !important',
			overflowWrap: 'anywhere'
		},
		// The cell gave the input its frame; a card has no cells.
		[`${ROW} > * .MuiInputBase-root`]: { border: 1, borderColor: 'divider', borderRadius: '6px' },
		[`${ROW} .sheet-grid-cell-content`]: { px: 0, minHeight: 0 },
		// A total has no value for every column.
		'& > table > tfoot > tr > :empty': { display: 'none' },
		[MERGED_ROW]: { display: 'flex', flexWrap: 'wrap', height: 'auto !important' },
		[`${MERGED_ROW} > *`]: {
			display: 'block',
			width: 'auto',
			minWidth: 0,
			height: 'auto !important',
			borderRight: 0
		},
		[`${MERGED_ROW} > [colspan]`]: { flex: '1 1 0' },
		[`${MERGED_ROW} > :not([colspan])`]: { display: 'flex', alignItems: 'center' },
		...byColumn,
		// Its options must be in sight: half a card hides the last ones.
		[`${ROW} > :has(.MuiToggleButtonGroup-root)`]: { gridColumn: '1 / -1' }
	};
}
