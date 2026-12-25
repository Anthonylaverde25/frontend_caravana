import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { EMPTY_PARTNER_VALUE, farmLocationLabel } from '../../utils/partnerFormat';

interface PartnerDrawerFarmsTabProps {
	farms: any[];
	onAddFarm?: () => void;
}

/** Associated origin farms list inside the partner drawer. */
export default function PartnerDrawerFarmsTab({ farms, onAddFarm }: PartnerDrawerFarmsTabProps) {
	return (
		<Stack spacing={2}>
			<Stack direction="row" justifyContent="space-between" alignItems="center">
				<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>
					{farms.length} {farms.length === 1 ? 'establecimiento' : 'establecimientos'}
				</Typography>
				{onAddFarm && (
					<Button
						size="small"
						variant="text"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>}
						onClick={onAddFarm}
						sx={{ textTransform: 'none', fontWeight: 600 }}
					>
						Añadir granja
					</Button>
				)}
			</Stack>

			{farms.length === 0 ? (
				<Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
					Todavía no tiene establecimientos registrados.
				</Typography>
			) : (
				<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
					{farms.map((farm: any, index: number) => (
						<Box key={farm.id ?? index} sx={{ py: 1.5 }}>
							<Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
								<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>{farm.name}</Typography>
								<Chip
									label={farm.is_active !== false ? 'Activa' : 'Inactiva'}
									size="small"
									color={farm.is_active !== false ? 'success' : 'default'}
									variant="outlined"
									sx={{ height: 20, fontSize: 'min', fontWeight: 600 }}
								/>
							</Stack>
							<Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
								<Typography variant="caption" color="text.secondary">
									{farmLocationLabel(farm)}
								</Typography>
								<Typography
									sx={{
										fontVariantNumeric: 'tabular-nums',
										fontSize: 'support',
										fontWeight: 600,
										color: farm.renspa ? 'primary.main' : 'text.disabled'
									}}
								>
									{farm.renspa || EMPTY_PARTNER_VALUE}
								</Typography>
							</Stack>
						</Box>
					))}
				</Stack>
			)}
		</Stack>
	);
}

