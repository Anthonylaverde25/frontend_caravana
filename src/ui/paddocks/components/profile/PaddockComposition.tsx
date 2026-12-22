import { Box, Button, Stack, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import HerdBatchCompositionTable from '@/ui/herd/components/detail/summary/HerdBatchCompositionTable';
import { formatPercent } from '@/ui/herd/utils/herdFormat';
import { paddockCategories, paddockSexes, weighedHeads } from './paddockProfileModel';

interface PaddockCompositionProps {
	paddock: PaddockOccupancy;
	onWeigh: (() => void) | null;
}

/** Who is in the paddock across its batches: the sex split and each category with its weight. */
export default function PaddockComposition({ paddock, onWeigh }: PaddockCompositionProps) {
	const { females, males } = paddockSexes(paddock);
	const total = females + males;
	const categories = paddockCategories(paddock);
	const { heads, weighed } = weighedHeads(paddock);
	const missing = heads - weighed;

	return (
		<Box component="section">
			<Stack
				spacing={1}
				sx={{ px: 3, pt: 0.5, pb: 1.5 }}
			>
				<Typography
					component="h2"
					sx={{ fontSize: '0.95rem', fontWeight: 600 }}
				>
					Composición
				</Typography>
				{total > 0 && (
					<>
						<Box
							role="img"
							aria-label={`${females} hembras, ${males} machos`}
							sx={{ display: 'flex', gap: '2px', height: 6 }}
						>
							{females > 0 && (
								<Box sx={{ flex: females, bgcolor: 'text.secondary', borderRadius: '3px' }} />
							)}
							{males > 0 && <Box sx={{ flex: males, bgcolor: 'action.disabled', borderRadius: '3px' }} />}
						</Box>
						<Stack
							direction="row"
							justifyContent="space-between"
							sx={{ fontSize: '0.75rem' }}
						>
							<span>{`${females} hembras · ${formatPercent(females, total)}`}</span>
							<Box
								component="span"
								sx={{ color: 'text.secondary' }}
							>
								{`${males} machos`}
							</Box>
						</Stack>
					</>
				)}
			</Stack>

			{categories.length > 0 && <HerdBatchCompositionTable categories={categories} />}

			<Box sx={{ px: 3, pt: 1.75 }}>
				{heads > 0 && (
					<Typography sx={{ fontSize: '0.78rem', color: missing > 0 ? 'warning.dark' : 'text.secondary' }}>
						{weighed === 0
							? 'Todavía no hay pesadas'
							: missing > 0
								? `${missing === 1 ? 'Falta pesar 1 cabeza' : `Faltan pesar ${missing} cabezas`}`
								: 'Todas las cabezas pesadas'}
					</Typography>
				)}
				{onWeigh && (
					<Button
						variant="text"
						size="small"
						onClick={onWeigh}
						sx={{ p: 0, mt: 0.5, minWidth: 0, fontWeight: 600, textTransform: 'none' }}
					>
						Pesar potrero
					</Button>
				)}
			</Box>
		</Box>
	);
}
