import { Box, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import type { PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import HerdBatchSection, { HerdBatchSectionAction } from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { herdBatchPath } from '@/ui/herd/utils/herdFormat';
import { useOriginState } from '@/hooks/useBackUrl';

const MAX_SHOWN = 5;

interface PaddockHeadsByBatchProps {
	batches: PaddockOccupant[];
	onShowAll: () => void;
}

/** The largest batches of the paddock, each with a bar measured against the largest one. */
export default function PaddockHeadsByBatch({ batches, onShowAll }: PaddockHeadsByBatchProps) {
	const origin = useOriginState();
	const sorted = [...batches].sort((a, b) => b.heads - a.heads);
	const largest = Math.max(1, sorted[0]?.heads ?? 0);
	const rest = sorted.slice(MAX_SHOWN);
	const restHeads = rest.reduce((sum, batch) => sum + batch.heads, 0);

	return (
		<HerdBatchSection
			title="Cabezas por lote"
			actions={
				<HerdBatchSectionAction
					label={batches.length > 1 ? `Ver los ${batches.length} lotes` : 'Ver el lote'}
					onClick={onShowAll}
					icon={null}
				/>
			}
		>
			<Stack spacing={1.75}>
				{sorted.slice(0, MAX_SHOWN).map((batch) => (
					<Box key={batch.id}>
						<Stack
							direction="row"
							justifyContent="space-between"
							spacing={1.5}
							sx={{ fontSize: '0.8125rem' }}
						>
							<Link
								component={RouterLink}
								to={herdBatchPath(batch.id)}
								state={origin}
								underline="hover"
								color="text.primary"
								noWrap
							>
								{batch.name}
							</Link>
							<Box
								component="span"
								sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}
							>
								<Box
									component="strong"
									sx={{ fontWeight: 600, color: 'text.primary' }}
								>
									{batch.heads}
								</Box>
								{' cab.'}
							</Box>
						</Stack>
						<Box sx={{ height: 6, mt: 0.75, bgcolor: 'action.hover' }}>
							<Box
								sx={{
									height: 6,
									width: `${(batch.heads / largest) * 100}%`,
									bgcolor: 'text.secondary'
								}}
							/>
						</Box>
					</Box>
				))}
				{rest.length > 0 && (
					<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
						{`Y ${rest.length} ${rest.length === 1 ? 'lote' : 'lotes'} más, con ${restHeads} cabezas`}
					</Typography>
				)}
			</Stack>
		</HerdBatchSection>
	);
}
