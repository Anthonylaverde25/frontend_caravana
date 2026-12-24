/** Side margin of everything on the paddock page: the same as its header. */
export const GUTTER = { xs: 2, sm: 3.5 } as const;

const edgesSx = { '&:first-of-type': { pl: GUTTER }, '&:last-of-type': { pr: GUTTER } } as const;

/** Table of the paddock page: from side to side of its section, rows told apart by a hairline. */
export const lineHeadSx = {
	px: { xs: 1, sm: 1.5 },
	py: 1,
	fontSize: '0.75rem',
	fontWeight: 500,
	lineHeight: 1.4,
	color: 'text.secondary',
	bgcolor: 'background.default',
	borderTop: 1,
	borderBottom: 1,
	borderColor: 'divider',
	...edgesSx
} as const;

export const lineCellSx = {
	px: { xs: 1, sm: 1.5 },
	py: 1.375,
	fontSize: '0.875rem',
	lineHeight: 1.4,
	color: 'text.primary',
	verticalAlign: 'top',
	borderBottom: 1,
	borderColor: 'divider',
	fontVariantNumeric: 'tabular-nums',
	...edgesSx
} as const;

/** On the body of a table that ends its section: the section already closes with a line. */
export const lastRowSx = { '& tr:last-of-type > td': { borderBottom: 0 } } as const;

export const lineTotalSx = { ...lineCellSx, fontWeight: 600, borderBottom: 0 } as const;

/** Second line of a cell. */
export const lineDetailSx = {
	display: 'block',
	fontSize: '0.8125rem',
	fontWeight: 400,
	color: 'text.secondary'
} as const;
