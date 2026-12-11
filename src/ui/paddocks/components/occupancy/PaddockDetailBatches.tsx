import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import PaddockBatchActionsMenu from './PaddockBatchActionsMenu';

interface PaddockDetailBatchesProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
}

const formatKg = (value: number | null) => (!value ? null : `${Math.round(value).toLocaleString('es-AR')} kg`);

/** List of batches currently inside the selected paddock, with quick actions and overflow menu. */
export default function PaddockDetailBatches({
	paddock,
	batchesById,
	canMove,
	canStartService,
	actions
}: PaddockDetailBatchesProps) {
	return (
		<Box sx={{ px: 3, pt: 2.25 }}>
			<Typography
				component="h3"
				sx={{ fontSize: '0.9rem', fontWeight: 700, mb: 1.25 }}
			>
				{`Lotes en este potrero (${paddock.batches.length})`}
			</Typography>

			{paddock.batches.length > 0 ? (
				<Stack
					spacing={1}
					sx={{ mb: 1 }}
				>
					{paddock.batches.map((occupant) => {
						const secondaryMeta = [
							formatKg(occupant.totalKg),
							occupant.females > 0 ? `${occupant.females} hembras` : null,
							`en el potrero ${sinceLabel(occupant.days ?? 0)}`
						]
							.filter(Boolean)
							.join(' · ');

						return (
							<Box
								key={occupant.id}
								sx={(theme) => ({
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'space-between',
									flexWrap: 'wrap',
									gap: 1.5,
									px: 2,
									py: 1.35,
									border: 1,
									borderColor: alpha(theme.palette.text.primary, 0.1),
									borderRadius: '8px',
									bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#F1F5F9',
									transition: theme.transitions.create(['border-color', 'background-color'], {
										duration: theme.transitions.duration.shortest
									}),
									'&:hover': {
										bgcolor:
											theme.palette.mode === 'dark'
												? 'rgba(255,255,255,0.07)'
												: '#E9EFF6',
										borderColor: alpha(theme.palette.text.primary, 0.18)
									}
								})}
							>
								<Box sx={{ minWidth: 0, flex: '1 1 200px' }}>
									<Typography
										noWrap
										sx={{ fontSize: '0.9rem', fontWeight: 700, color: 'text.primary' }}
									>
										{occupant.name}
									</Typography>
									<Typography sx={{ fontSize: '0.76rem', color: 'text.secondary', mt: 0.25 }}>
										<Box
											component="span"
											sx={{
												fontWeight: 700,
												color: 'text.primary',
												fontVariantNumeric: 'tabular-nums'
											}}
										>
											{`${occupant.heads.toLocaleString('es-AR')} cab.`}
										</Box>
										{secondaryMeta ? ` · ${secondaryMeta}` : ''}
									</Typography>
								</Box>

								<PaddockBatchActionsMenu
									occupant={occupant}
									paddock={paddock}
									batch={batchesById.get(occupant.id)}
									canMove={canMove}
									canStartService={canStartService}
									actions={actions}
								/>
							</Box>
						);
					})}
				</Stack>
			) : (
				<Box
					sx={{
						p: 2,
						borderRadius: '8px',
						border: 1,
						borderStyle: 'dashed',
						borderColor: 'divider',
						bgcolor: 'background.default'
					}}
				>
					<Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
						{paddock.daysResting !== null
							? `Potrero descansando hace ${sinceLabel(paddock.daysResting)}. No tiene lotes asignados actualmente.`
							: 'Este potrero no tiene lotes asignados actualmente.'}
					</Typography>
				</Box>
			)}
		</Box>
	);
}
