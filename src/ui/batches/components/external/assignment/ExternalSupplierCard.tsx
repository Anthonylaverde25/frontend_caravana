import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { SupplierLots } from '@/core/batches/domain/rules/externalAssignment';
import ExternalLotTable from './ExternalLotTable';
import { useExternalGridStyles } from './externalGridStyles';
import type { ExternalAnimals } from './useExternalAnimals';

/** A supplier with the purchase batches that still have animals to assign. */
export function ExternalSupplierCard({ supplier, animals }: { supplier: SupplierLots; animals: ExternalAnimals }) {
	const { active, border, isDark } = useExternalGridStyles();
	const { lots, heads } = supplier;

	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: border,
				borderRadius: '8px',
				overflow: 'hidden',
				bgcolor: 'background.paper'
			}}
		>
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				alignItems={{ xs: 'flex-start', md: 'center' }}
				justifyContent="space-between"
				spacing={1.5}
				sx={{
					px: 2.5,
					py: 1.5,
					borderBottom: '2px solid',
					borderColor: isDark ? alpha(active, 0.55) : alpha(active, 0.35),
					bgcolor: isDark
						? alpha(active, 0.16)
						: `linear-gradient(90deg, ${alpha(active, 0.1)} 0%, ${alpha(active, 0.03)} 100%)`,
					backgroundColor: 'primary.soft'
				}}
			>
				<Stack
					direction="row"
					spacing={1.5}
					alignItems="center"
				>
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							width: 32,
							height: 32,
							borderRadius: '8px',
							bgcolor: active,
							color: 'primary.contrastText',
							flexShrink: 0,
							boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:building-storefront</FuseSvgIcon>
					</Box>
					<Box>
						<Typography
							variant="subtitle1"
							sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}
						>
							{supplier.providerName}
						</Typography>
						<Typography
							variant="caption"
							sx={{ color: 'text.secondary', fontWeight: 500 }}
						>
							{lots.length} {lots.length === 1 ? 'lote' : 'lotes'} &bull; {heads} cabezas
						</Typography>
					</Box>
				</Stack>

				<Chip
					size="small"
					variant="outlined"
					label={`${heads} cabezas`}
					sx={{
						fontWeight: 600,
						color: active,
						borderColor: alpha(active, 0.4),
						bgcolor: 'background.paper'
					}}
				/>
			</Stack>

			<Stack spacing={0}>
				{lots.map((lot) => (
					<ExternalLotTable
						key={lot.batch.id}
						lot={lot}
						selectedIds={animals.selectedIds}
						onToggle={animals.toggle}
						onToggleMany={animals.toggleMany}
					/>
				))}
			</Stack>
		</Paper>
	);
}

export default ExternalSupplierCard;
