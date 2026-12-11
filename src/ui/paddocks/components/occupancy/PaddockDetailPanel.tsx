import { Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate, formatHa, PADDOCK_KIND_LABEL, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import PaddockServiceLine, { PaddockServiceBadge } from './PaddockServiceLine';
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
	const area = formatHa(paddock.areaHa);

	const subtitleParts = paddock.isOccupied
		? [
				PADDOCK_KIND_LABEL[paddock.kind],
				paddock.code,
				area,
				paddock.occupiedSince ? `ocupado desde el ${formatDate(paddock.occupiedSince)}` : null,
				`${paddock.batches.length} ${paddock.batches.length === 1 ? 'lote' : 'lotes'}`
			]
		: [
				PADDOCK_KIND_LABEL[paddock.kind],
				paddock.code,
				area,
				paddock.daysResting !== null
					? `descansa hace ${sinceLabel(paddock.daysResting)}`
					: 'sin uso registrado'
			];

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
				<Box
					sx={{
						px: 3,
						pt: paddock.service ? 2.5 : 2,
						pb: 2,
						borderBottom: 1,
						borderColor: 'divider',
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 2
					}}
				>
					<Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
						<Stack
							direction="row"
							alignItems="center"
							flexWrap="wrap"
							spacing={1.25}
							useFlexGap
						>
							<Typography
								component="h2"
								sx={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.2 }}
							>
								{paddock.name}
							</Typography>
							<Box
								sx={{
									display: 'inline-flex',
									alignItems: 'center',
									gap: 0.65,
									pl: 1.25,
									borderLeft: 1,
									borderColor: 'divider'
								}}
							>
								<Box
									sx={{
										width: 7,
										height: 7,
										borderRadius: '50%',
										bgcolor: paddock.isOccupied ? 'success.main' : 'text.disabled',
										flexShrink: 0
									}}
								/>
								<Typography
									component="span"
									sx={{
										fontSize: '0.8rem',
										fontWeight: 600,
										color: paddock.isOccupied ? 'text.primary' : 'text.secondary',
										lineHeight: 1
									}}
								>
									{paddock.isOccupied ? 'Ocupado' : 'Libre'}
								</Typography>
							</Box>
						</Stack>
						<Typography sx={{ mt: 0.5, fontSize: '0.82rem', color: 'text.secondary' }}>
							{subtitleParts.filter(Boolean).join(' · ') || '—'}
						</Typography>
					</Box>

					<Stack
						direction="row"
						spacing={1}
						flexWrap="wrap"
						useFlexGap
						alignItems="center"
					>
						<PaddockServiceLine
							paddock={paddock}
							canRelease={canStartService}
							onRelease={() => actions.releaseBulls(paddock)}
						/>
						{canMove && paddock.batches.length > 0 && (
							<Button
								size="small"
								variant="text"
								color="inherit"
								startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
								onClick={() => actions.rotate(paddock)}
								sx={{
									height: 34,
									px: 1.5,
									fontSize: '0.8125rem',
									fontWeight: 600,
									textTransform: 'none',
									borderRadius: '6px',
									bgcolor: 'action.hover',
									color: 'text.primary',
									'&:hover': { bgcolor: 'action.selected' }
								}}
							>
								{paddock.batches.length > 1 ? 'Rotar potrero completo' : 'Rotar'}
							</Button>
						)}
					</Stack>
				</Box>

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

				<PaddockDetailBatches
					paddock={paddock}
					batchesById={batchesById}
					canMove={canMove}
					canStartService={canStartService}
					actions={actions}
				/>

				{paddock.notes && (
					<Box sx={{ px: 3, pt: 2 }}>
						<Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}>
							Notas
						</Typography>
						<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>{paddock.notes}</Typography>
					</Box>
				)}

				<Typography
					component="h3"
					sx={{ px: 3, pt: 2.75, pb: 1, fontSize: '0.9rem', fontWeight: 700 }}
				>
					Movimientos recientes
				</Typography>
				<PaddockDetailMovements paddockId={paddock.id} />
			</Box>
		</Box>
	);
}
