import { Box, Typography } from '@mui/material';

export interface SheetStat {
	label: string;
	value: string;
	hint?: string | null;
}

/** The few figures under a sheet's header, in one row with dividers: no cards. */
export function SheetStatStrip({ stats }: { stats: SheetStat[] }) {
	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(auto-fit, minmax(160px, 1fr))' },
				borderBottom: 1,
				borderColor: 'divider',
				'& > *:not(:last-child)': { borderRight: 1, borderColor: 'divider' }
			}}
		>
			{stats.map((s) => (
				<Box
					key={s.label}
					sx={{ px: 3, py: 1.75 }}
				>
					<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{s.label}</Typography>
					<Typography sx={{ fontSize: '1.1rem', fontWeight: 700, mt: 0.25 }}>{s.value}</Typography>
					{s.hint && (
						<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.25 }}>
							{s.hint}
						</Typography>
					)}
				</Box>
			))}
		</Box>
	);
}

export default SheetStatStrip;
