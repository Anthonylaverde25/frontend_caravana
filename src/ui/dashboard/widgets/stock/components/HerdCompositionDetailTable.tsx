import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { alpha } from '@mui/material/styles';
import { HerdVolumeHierarchy } from '../types/herdGraph.types';
import { DASHBOARD_COLORS } from '../../../theme/dashboardTokens';
import { formatNumber, formatPercent } from '../../../theme/formatters';

interface HerdCompositionDetailTableProps {
	hierarchy: HerdVolumeHierarchy;
}

/** Clean unified tabular detail of all female and male categories in the herd. */
export function HerdCompositionDetailTable({ hierarchy }: HerdCompositionDetailTableProps) {
	const rows = [
		...hierarchy.females.categories.map((c) => ({ ...c, sexLabel: 'Hembra', accent: DASHBOARD_COLORS.accent })),
		...hierarchy.males.categories.map((c) => ({ ...c, sexLabel: 'Macho', accent: DASHBOARD_COLORS.info }))
	];

	if (rows.length === 0) {
		return (
			<Box sx={{ py: 4, textAlign: 'center' }}>
				<Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
					Sin animales registrados.
				</Typography>
			</Box>
		);
	}

	return (
		<TableContainer sx={{ overflowX: 'auto' }}>
			<Table size="small">
				<TableHead>
					<TableRow
						sx={{
							'& th': {
								fontSize: '0.71875rem',
								fontWeight: 600,
								color: 'text.secondary',
								py: 1,
								borderBottom: 1,
								borderColor: 'divider',
								whiteSpace: 'nowrap'
							}
						}}
					>
						<TableCell sx={{ pl: 2.25 }}>Categoría</TableCell>
						<TableCell sx={{ width: 110 }}>Sexo</TableCell>
						<TableCell align="right" sx={{ width: 100 }}>
							Cabezas
						</TableCell>
						<TableCell align="right" sx={{ width: 110 }}>
							% del sexo
						</TableCell>
						<TableCell align="right" sx={{ width: 120, pr: 2.25 }}>
							% del rodeo
						</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{rows.map((row) => (
						<TableRow
							key={row.id}
							hover
							sx={{
								'& td': {
									fontSize: '0.8125rem',
									py: 0.9,
									borderColor: (t) =>
										t.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'
								},
								'&:last-child td': { borderBottom: 0 }
							}}
						>
							<TableCell sx={{ pl: 2.25, fontWeight: 500, color: 'text.primary' }}>{row.label}</TableCell>
							<TableCell>
								<Box
									component="span"
									sx={{
										display: 'inline-flex',
										alignItems: 'center',
										gap: 0.5,
										px: 0.75,
										py: 0.1875,
										borderRadius: '3px',
										fontSize: '0.7rem',
										fontWeight: 600,
										color: row.accent,
										bgcolor: alpha(row.accent, 0.1)
									}}
								>
									{row.sexLabel}
								</Box>
							</TableCell>
							<TableCell align="right" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
								{formatNumber(row.heads)}
							</TableCell>
							<TableCell align="right" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
								{formatPercent(row.pctOfSex, 1)}
							</TableCell>
							<TableCell align="right" sx={{ pr: 2.25, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
								{formatPercent(row.pctOfTotal, 1)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
}

export default HerdCompositionDetailTable;
