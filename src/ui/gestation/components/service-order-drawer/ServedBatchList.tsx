import { Box, Chip, Stack, Typography } from '@mui/material';
import type { ServiceOrderServedBatch } from '@/features/gestation/hooks/useServiceOrders';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';

interface ServedBatchListProps {
	title: string;
	batches: ServiceOrderServedBatch[];
}

/** One group of the order's batches (chosen, or left with the bulls) with the days of each. */
export default function ServedBatchList({ title, batches }: ServedBatchListProps) {
	if (batches.length === 0) return null;

	return (
		<Box>
			<Typography
				variant="overline"
				sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 1 }}
			>
				{title}
			</Typography>
			<Stack
				spacing={0.75}
				sx={{ mt: 0.5 }}
			>
				{batches.map((b) => (
					<Stack
						// A batch that left and came back has one row per stay.
						key={`${b.batch_id}-${b.served_from ?? 'planned'}`}
						direction="row"
						alignItems="center"
						justifyContent="space-between"
						spacing={1}
					>
						<Typography
							variant="body2"
							sx={{ fontWeight: 700 }}
						>
							{b.batch_name ?? `Lote #${b.batch_id}`}
							{b.joined_after_start && (
								<Chip
									label="Entró después"
									size="small"
									variant="outlined"
									sx={{ ml: 1, height: 18, fontSize: '0.62rem' }}
								/>
							)}
						</Typography>
						<Typography
							variant="caption"
							sx={{ color: 'text.secondary', flexShrink: 0 }}
						>
							{b.served_from ? `desde ${formatDay(b.served_from)}` : 'sin iniciar'}
							{b.served_until ? ` hasta ${formatDay(b.served_until)}` : ''}
						</Typography>
					</Stack>
				))}
			</Stack>
		</Box>
	);
}
