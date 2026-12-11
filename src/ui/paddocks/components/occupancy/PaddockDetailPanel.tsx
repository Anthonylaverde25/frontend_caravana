import { useEffect, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { PaddockServiceBadge } from './PaddockServiceLine';
import PaddockDetailHeader from './PaddockDetailHeader';
import PaddockDetailStats from './PaddockDetailStats';
import PaddockDetailBatches from './PaddockDetailBatches';
import PaddockDetailMovements from './PaddockDetailMovements';

interface PaddockDetailPanelProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
}

/** Right-hand detail workspace for the paddock currently selected in the sidebar. */
export default function PaddockDetailPanel({
	paddock,
	batchesById,
	canMove,
	canStartService,
	actions
}: PaddockDetailPanelProps) {
	const [section, setSection] = useState<'batches' | 'movements'>('batches');

	useEffect(() => {
		setSection('batches');
	}, [paddock.id]);

	return (
		<Box sx={{ position: 'relative', height: '100%' }}>
			{paddock.service && <PaddockServiceBadge service={paddock.service} />}

			<Box
				sx={{
					height: '100%',
					overflowY: 'auto',
					bgcolor: 'background.paper',
					borderRadius: { xs: '0 0 7px 7px', md: '0 7px 7px 0' }
				}}
			>
				<PaddockDetailHeader
					paddock={paddock}
					canMove={canMove}
					canStartService={canStartService}
					onReleaseBulls={() => actions.releaseBulls(paddock)}
					onRotate={() => actions.rotate(paddock)}
				/>

				<PaddockDetailStats paddock={paddock} />

				{paddock.openIncidents.length > 0 && (
					<Stack
						spacing={1}
						sx={{ px: 3, pt: 2 }}
					>
						{paddock.openIncidents.map((incident) => (
							<ServiceIncidentCard
								key={incident.id}
								incident={incident}
								readOnly={!canMove}
							/>
						))}
					</Stack>
				)}

				<Box
					sx={{
						px: 3,
						pt: 2.25,
						pb: 1.25,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						flexWrap: 'wrap',
						gap: 1
					}}
				>
					<Typography
						component="h3"
						sx={{ fontSize: '0.9rem', fontWeight: 700, color: 'text.primary' }}
					>
						{section === 'batches'
							? `Lotes en este potrero (${paddock.batches.length})`
							: 'Movimientos recientes'}
					</Typography>

					<Button
						size="small"
						variant="text"
						onClick={() => setSection((prev) => (prev === 'batches' ? 'movements' : 'batches'))}
						startIcon={
							<FuseSvgIcon size={15}>
								{section === 'batches'
									? 'heroicons-outline:clock'
									: 'heroicons-outline:rectangle-stack'}
							</FuseSvgIcon>
						}
						sx={{
							height: 30,
							px: 1.25,
							borderRadius: '6px',
							textTransform: 'none',
							fontSize: '0.78rem',
							fontWeight: 600,
							bgcolor: 'action.hover',
							color: 'text.primary',
							'&:hover': { bgcolor: 'action.selected' }
						}}
					>
						{section === 'batches'
							? 'Movimientos recientes'
							: `Volver a lotes (${paddock.batches.length})`}
					</Button>
				</Box>

				{section === 'batches' ? (
					<>
						<PaddockDetailBatches
							paddock={paddock}
							batchesById={batchesById}
							canMove={canMove}
							canStartService={canStartService}
							actions={actions}
						/>

						{paddock.notes && (
							<Box sx={{ px: 3, pt: 0.5, pb: 3 }}>
								<Typography
									sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}
								>
									Notas
								</Typography>
								<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
									{paddock.notes}
								</Typography>
							</Box>
						)}
					</>
				) : (
					<PaddockDetailMovements paddockId={paddock.id} />
				)}
			</Box>
		</Box>
	);
}
