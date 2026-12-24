import { Paper, Stack, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';

/** "1. Potrero" of «Soltar toros»: where the bulls go out and what stands there. Read-only. */
export default function ReleaseBullsContextCard({ paddock }: { paddock: PaddockOccupancy }) {
	const { batches, heads } = paddock;

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>1. Potrero</Typography>
			<Stack
				spacing={0.25}
				sx={{ mt: 1.5 }}
			>
				<Typography sx={{ fontWeight: 600, color: 'primary.main' }}>{paddock.name}</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ fontWeight: 600 }}
				>
					{`${heads} cab. · ${batches.length} ${batches.length === 1 ? 'lote' : 'lotes'}`}
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ pt: 0.75 }}
				>
					Los toros sirven a todas las vacías de los lotes marcados: una sola orden para todos.
				</Typography>
			</Stack>
		</Paper>
	);
}
