import { Box, Stack, Typography } from '@mui/material';
import { formatHa, PADDOCK_KIND_LABEL } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import PaddockMapCardState from '@/ui/paddocks/components/map/view/PaddockMapCardState';
import PaddockMapCardSummary from '@/ui/paddocks/components/map/view/PaddockMapCardSummary';
import PaddockDetailMovements from '@/ui/paddocks/components/occupancy/PaddockDetailMovements';
import EntityDrawerShell from '../EntityDrawerShell';
import type { EntityDrawerProps } from './entityDrawerProps';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';

/** A paddock today: its state, batches, hectares and recent movements. */
export function PaddockEntityDrawer({ id, label, open, onClose, onNavigate }: EntityDrawerProps) {
	const { data, isLoading, isError } = usePaddockOccupancy();
	const paddock = data?.paddocks.find((p) => p.id === id);

	return (
		<EntityDrawerShell
			open={open}
			onClose={onClose}
			icon="heroicons-outline:map"
			title={paddock?.name ?? label ?? 'Potrero'}
			subtitle={
				paddock
					? [
							PADDOCK_KIND_LABEL[paddock.kind],
							paddock.code,
							formatHa(paddock.areaHa) ?? 'sin superficie declarada'
						]
							.filter(Boolean)
							.join(' · ')
					: undefined
			}
			isLoading={isLoading}
			// An archived paddock is no longer in the occupancy.
			isError={isError || (!isLoading && !paddock)}
			screen={{ route: paddockProfilePath(id), label: 'Abrir potrero' }}
			onNavigate={onNavigate}
		>
			{paddock && (
				<Stack spacing={1}>
					<Box sx={{ px: 2 }}>
						<PaddockMapCardState paddock={paddock} />
					</Box>
					<PaddockMapCardSummary
						paddock={paddock}
						occupancy={paddock}
						drawnBy={null}
						readOnly
					/>
					<Typography
						component="h3"
						sx={{ px: 2, fontSize: 'support', fontWeight: 600 }}
					>
						Movimientos
					</Typography>
					{/* Its own side padding is wider than the summary's. */}
					<Box sx={{ mx: -1 }}>
						<PaddockDetailMovements paddockId={paddock.id} />
					</Box>
				</Stack>
			)}
		</EntityDrawerShell>
	);
}

export default PaddockEntityDrawer;
