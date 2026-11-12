import { Box, FormControlLabel, Paper, Stack, Switch, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { CategoryCount } from './activityTransfer';

interface ActivityTransferCategoryCardProps {
	categories: CategoryCount[];
	/** The category is decided at the chute: the order is issued without it. */
	atChute: boolean;
	/** Absent when registering: what already happened has no chute left to decide at. */
	onAtChuteChange?: (value: boolean) => void;
}

/**
 * "2. Categorías": what the batch holds by animal category and how much of each is ticked, and
 * whether the new category is decided now (per animal, in the grid) or at the chute.
 */
export default function ActivityTransferCategoryCard({
	categories,
	atChute,
	onAtChuteChange
}: ActivityTransferCategoryCardProps) {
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
			{onAtChuteChange && (
				<Box sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
					<FormControlLabel
						control={
							<Switch
								size="small"
								checked={atChute}
								onChange={(e) => onAtChuteChange(e.target.checked)}
							/>
						}
						label="La categoría se decide en la manga"
						slotProps={{ typography: { variant: 'body2', sx: { fontWeight: 600 } } }}
						sx={{ ml: 0, gap: 1 }}
					/>
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{ display: 'block', mt: 0.5, lineHeight: 1.4 }}
					>
						{atChute
							? 'Se emite la orden sin categoría destino; se anota en la planilla o al ejecutarla.'
							: 'La categoría destino de cada animal se elige en la grilla.'}
					</Typography>
				</Box>
			)}
		</Paper>
	);
}
