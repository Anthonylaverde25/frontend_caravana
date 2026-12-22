import { Box, Skeleton, Typography } from '@mui/material';
import { paddockMovements } from '@/core/paddocks/domain/rules/paddockMovements';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import HerdBatchSection, { HerdBatchSectionAction } from '@/ui/herd/components/detail/summary/HerdBatchSection';

const MAX_SHOWN = 5;

/** The last entries and exits of the paddock; the rest are in their tab. */
export default function PaddockRecentMovements({ paddockId, onShowAll }: { paddockId: number; onShowAll: () => void }) {
	const { data: stays, isLoading, isError } = usePaddockHistory(paddockId);
	const movements = paddockMovements(stays ?? []);

	return (
		<HerdBatchSection
			title="Últimos movimientos"
			actions={
				movements.length > 0 && (
					<HerdBatchSectionAction
						label="Ver todos"
						onClick={onShowAll}
						icon={null}
					/>
				)
			}
		>
			{isLoading && (
				<Skeleton
					variant="rounded"
					height={120}
				/>
			)}
			{!isLoading && movements.length === 0 && (
				<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
					{isError ? 'No se pudieron cargar los movimientos.' : 'Todavía no tiene movimientos registrados.'}
				</Typography>
			)}
			{movements.length > 0 && (
				<Box>
					{movements.slice(0, MAX_SHOWN).map((movement) => (
						<Box
							key={movement.key}
							sx={{
								display: 'grid',
								gridTemplateColumns: '88px minmax(0, 1fr)',
								gap: 1.5,
								py: 1,
								borderBottom: 1,
								borderColor: 'divider',
								fontSize: '0.8125rem'
							}}
						>
							<Box
								component="span"
								sx={{ color: 'text.secondary' }}
							>
								{formatDate(movement.date)}
							</Box>
							<span>
								{`${movement.kind} `}
								<Box
									component="strong"
									sx={{ fontWeight: 600 }}
								>
									{movement.batchName}
								</Box>
								{movement.exitLabel && (
									<Box
										component="span"
										sx={{ color: 'text.secondary' }}
									>
										{` · ${movement.exitLabel}`}
									</Box>
								)}
							</span>
						</Box>
					))}
				</Box>
			)}
		</HerdBatchSection>
	);
}
