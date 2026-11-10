import { Box, Paper, Stack, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { CategoryCount } from './activityTransfer';

interface ActivityTransferCategoryCardProps {
	categories: CategoryCount[];
}

/** "2. Categorías": what the batch holds by animal category and how much of each is ticked. */
export default function ActivityTransferCategoryCard({ categories }: ActivityTransferCategoryCardProps) {
	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>2. Categorías del lote</Typography>
			{categories.length === 0 ? (
				<Typography
					variant="body2"
					color="text.disabled"
					sx={{ mt: 1.5, fontStyle: 'italic' }}
				>
					Sin animales en el lote.
				</Typography>
			) : (
				<Stack
					spacing={0}
					sx={{ mt: 1 }}
				>
					{categories.map((c) => (
						<Box
							key={c.category}
							sx={{
								display: 'flex',
								alignItems: 'center',
								gap: 1,
								py: 0.75,
								borderBottom: 1,
								borderColor: 'divider',
								'&:last-of-type': { borderBottom: 0 }
							}}
						>
							<Typography
								variant="body2"
								sx={{ flex: 1, fontWeight: 600 }}
							>
								{c.category}
							</Typography>
							<Typography
								variant="caption"
								sx={{ fontWeight: 700, color: c.picked > 0 ? 'primary.main' : 'text.disabled' }}
							>
								{`${c.picked} de ${c.total}`}
							</Typography>
						</Box>
					))}
				</Stack>
			)}
		</Paper>
	);
}
