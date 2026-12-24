import { Box, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { paddockMovements } from '@/core/paddocks/domain/rules/paddockMovements';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { GUTTER, lastRowSx, lineCellSx, lineHeadSx } from './lineTableSx';
import ProfileSection from './ProfileSection';
import TextAction from './TextAction';

const MAX_SHOWN = 5;
const wideOnly = { display: { xs: 'none', sm: 'table-cell' } } as const;

/** The last entries and exits of the paddock; the rest are in their tab. */
export default function PaddockRecentMovements({ paddockId, onShowAll }: { paddockId: number; onShowAll: () => void }) {
	const { data: stays, isLoading, isError } = usePaddockHistory(paddockId);
	const movements = paddockMovements(stays ?? []);

	return (
		<ProfileSection
			flush
			title="Últimos movimientos"
			actions={movements.length > 0 && <TextAction onClick={onShowAll}>Ver todos</TextAction>}
		>
			{isLoading && (
				<Skeleton
					variant="rounded"
					height={120}
					sx={{ mx: GUTTER, mb: 2.5 }}
				/>
			)}
			{!isLoading && movements.length === 0 && (
				<Typography sx={{ px: GUTTER, pb: 2.5, fontSize: '0.875rem', color: 'text.secondary' }}>
					{isError ? 'No se pudieron cargar los movimientos.' : 'Todavía no tiene movimientos registrados.'}
				</Typography>
			)}
			{movements.length > 0 && (
				<ResponsiveTableContainer phoneLayout="scroll">
					<Table aria-label="Últimos movimientos">
						<TableHead>
							<TableRow>
								<TableCell sx={{ ...lineHeadSx, width: { xs: 112, sm: '16%' } }}>Fecha</TableCell>
								<TableCell sx={{ ...lineHeadSx, ...wideOnly, width: '16%' }}>Movimiento</TableCell>
								<TableCell sx={lineHeadSx}>Lote</TableCell>
								<TableCell sx={{ ...lineHeadSx, width: { xs: '34%', sm: '26%' } }}>Al salir</TableCell>
								<TableCell sx={{ ...lineHeadSx, ...wideOnly, width: '14%' }}>Estuvo</TableCell>
							</TableRow>
						</TableHead>
						<TableBody sx={lastRowSx}>
							{movements.slice(0, MAX_SHOWN).map((movement) => (
								<TableRow
									key={movement.key}
									hover
								>
									<TableCell sx={lineCellSx}>
										{formatDate(movement.date)}
										<Box sx={{ display: { sm: 'none' }, color: 'text.secondary' }}>
											{movement.kind}
										</Box>
									</TableCell>
									<TableCell sx={{ ...lineCellSx, ...wideOnly }}>{movement.kind}</TableCell>
									<TableCell sx={{ ...lineCellSx, fontWeight: 600 }}>{movement.batchName}</TableCell>
									<TableCell sx={lineCellSx}>{movement.exitLabel ?? EMPTY_VALUE}</TableCell>
									<TableCell sx={{ ...lineCellSx, ...wideOnly }}>
										{movement.days === null ? EMPTY_VALUE : daysLabel(movement.days)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</ResponsiveTableContainer>
			)}
		</ProfileSection>
	);
}
