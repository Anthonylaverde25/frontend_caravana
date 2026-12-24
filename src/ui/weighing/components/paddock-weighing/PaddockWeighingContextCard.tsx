import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { BatchWeighingEntry, PaddockWeighingCompositionRow } from '@/core/weighing/domain/entities/Weighing';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { categorySexLabel } from '@/core/weighing/domain/rules/categorySexLabel';

interface PaddockWeighingContextCardProps {
	paddock: PaddockOccupancy;
	rows: PaddockWeighingCompositionRow[];
	entry: BatchWeighingEntry;
}

/**
 * "1. Potrero": which batches go through the chute and who is in each. The weight will belong to
 * each batch; the paddock only names the pass.
 */
export function PaddockWeighingContextCard({ paddock, rows, entry }: PaddockWeighingContextCardProps) {
	const batches = [...new Map(rows.map((r) => [r.batch_id, r.batch_name])).entries()].map(([id, name]) => ({
		id,
		name,
		categories: rows.filter((r) => r.batch_id === id)
	}));
	const total = rows.reduce((sum, r) => sum + r.heads, 0);

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>1. Potrero</Typography>
			<Stack
				spacing={1.5}
				sx={{ mt: 1.5 }}
			>
				<Stack spacing={0.25}>
					<Typography sx={{ fontWeight: 600, color: 'primary.main' }}>{paddock.name}</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{ fontWeight: 600 }}
					>
						{total} cab. · {batches.length} {batches.length === 1 ? 'lote' : 'lotes'}
					</Typography>
				</Stack>

				<Stack spacing={1}>
					{batches.map((batch) => (
						<Box key={batch.id}>
							<Stack
								direction="row"
								justifyContent="space-between"
							>
								<Typography
									variant="caption"
									sx={{ fontWeight: 600 }}
								>
									{batch.name}
								</Typography>
								<Typography
									variant="caption"
									color="text.secondary"
								>
									{batch.categories.reduce((sum, c) => sum + c.heads, 0)} cab.
								</Typography>
							</Stack>
							<Typography
								variant="caption"
								color="text.secondary"
								component="div"
							>
								{batch.categories
									.map((c) => `${categorySexLabel(c.category_name, c.sex)} ${c.heads}`)
									.join(' · ')}
							</Typography>
						</Box>
					))}
				</Stack>

				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					{entry === 'BY_CATEGORY'
						? 'Cargá un promedio por lote y categoría. La fila que quede vacía conserva el peso de sus animales.'
						: 'Indicá de qué lote y categoría es cada jaula. Si subieron mezcladas, ese peso no se puede repartir.'}{' '}
					El peso queda en cada lote, no en el potrero.
				</Alert>
				{paddock.service && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						Los toros de {paddock.service.code} que están en este potrero no entran en esta pesada: se pesan
						por caravana.
					</Alert>
				)}
			</Stack>
		</Paper>
	);
}
