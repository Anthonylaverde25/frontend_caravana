/** Table of the paddock page: rows told apart by a hairline, with no grid, over the white sheet. */
export const lineHeadSx = {
	px: 0,
	pr: 2,
	py: 1,
	fontSize: '0.75rem',
	fontWeight: 400,
	lineHeight: 1.4,
	color: 'text.secondary',
	bgcolor: 'transparent',
	borderBottom: 1,
	borderColor: 'divider',
	'&:last-of-type': { pr: 0 }
} as const;

export const lineCellSx = {
	px: 0,
	pr: 2,
	py: 1.25,
	fontSize: '0.875rem',
	lineHeight: 1.4,
	color: 'text.primary',
	verticalAlign: 'top',
	borderBottom: 1,
	borderColor: 'divider',
	fontVariantNumeric: 'tabular-nums',
	'&:last-of-type': { pr: 0 }
} as const;

export const lineTotalSx = { ...lineCellSx, fontWeight: 600, borderBottom: 0 } as const;

/** Second line of a cell. */
export const lineDetailSx = {
	display: 'block',
	fontSize: '0.8125rem',
	fontWeight: 400,
	color: 'text.secondary'
} as const;
