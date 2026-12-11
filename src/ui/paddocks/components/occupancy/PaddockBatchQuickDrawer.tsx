import { useNavigate } from 'react-router';
import { Box, Button, Drawer, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupant, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { herdBatchPath, SERVICE_COLOR } from '@/ui/herd/utils/herdFormat';
import PaddockBatchQuickDrawerBody from './PaddockBatchQuickDrawerBody';

interface PaddockBatchQuickDrawerProps {
	occupant: PaddockOccupant | null;
	paddock: PaddockOccupancy;
	batch?: Batch;
	canMove: boolean;
	actions: HerdNavigatorActions;
	onClose: () => void;
}

/**
 * Lightweight slide-over quick-peek drawer when clicking a batch card inside a paddock.
 * Keeps the user in the Potreros tab while offering fast inspection and jump-to-full-detail.
 */
export default function PaddockBatchQuickDrawer({
	occupant,
	paddock,
	batch,
	canMove,
	actions,
	onClose
}: PaddockBatchQuickDrawerProps) {
	const navigate = useNavigate();
	const open = occupant !== null;
	const service = batch?.active_service_order ?? null;

	const handleMove = () => {
		if (!occupant) return;
		onClose();
		actions.move({
			id: occupant.id,
			name: occupant.name,
			currentPaddock: {
				id: paddock.id,
				name: paddock.name,
				kind: paddock.kind,
				since: occupant.since
			}
		});
	};

	const handleWeigh = () => {
		if (!batch) return;
		onClose();
		actions.weigh(batch.id);
	};

	const handleTagCalves = (batchId: number) => {
		onClose();
		actions.tagCalves(batchId);
	};

	const overline = [paddock.name, batch?.activity_name, batch?.batch_type_name].filter(Boolean).join(' · ');

	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: { xs: '100%', sm: 440 },
					bgcolor: 'background.paper',
					display: 'flex',
					flexDirection: 'column'
				}
			}}
		>
			{occupant && (
				<>
					<Box
						sx={{
							p: 2,
							px: 2.5,
							borderBottom: 1,
							borderColor: 'divider',
							display: 'flex',
							alignItems: 'flex-start',
							justifyContent: 'space-between',
							gap: 1.5
						}}
					>
						<Box sx={{ minWidth: 0 }}>
							<Typography
								noWrap
								sx={{ fontSize: '0.73rem', fontWeight: 600, color: 'text.secondary' }}
							>
								{overline}
							</Typography>
							<Stack
								direction="row"
								alignItems="center"
								flexWrap="wrap"
								spacing={1}
								useFlexGap
								sx={{ mt: 0.35 }}
							>
								<Typography
									variant="h6"
									sx={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.2 }}
								>
									{occupant.name}
								</Typography>
								{service && (
									<Box
										sx={{
											display: 'inline-flex',
											alignItems: 'center',
											gap: 0.45,
											px: 0.8,
											py: 0.2,
											borderRadius: '5px',
											bgcolor: SERVICE_COLOR,
											color: '#FFFFFF'
										}}
									>
										<FuseSvgIcon size={11}>heroicons-outline:fire</FuseSvgIcon>
										<Typography
											component="span"
											sx={{ fontSize: '0.64rem', fontWeight: 700, letterSpacing: '0.04em' }}
										>
											{`EN SERVICIO · ${service.code}`}
										</Typography>
									</Box>
								)}
							</Stack>
						</Box>
						<IconButton
							size="small"
							onClick={onClose}
							aria-label="Cerrar resumen del lote"
							sx={{ color: 'primary.main' }}
						>
							<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
						</IconButton>
					</Box>

					<Box sx={{ flex: 1, overflowY: 'auto' }}>
						<PaddockBatchQuickDrawerBody
							occupant={occupant}
							batch={batch}
							onTagCalves={handleTagCalves}
						/>
					</Box>

					<Box
						sx={{
							p: 2,
							px: 2.5,
							bgcolor: 'background.default',
							borderTop: 1,
							borderColor: 'divider',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							gap: 1
						}}
					>
						<Stack
							direction="row"
							spacing={0.5}
						>
							{canMove && (
								<Button
									size="small"
									variant="text"
									onClick={handleMove}
									sx={{
										textTransform: 'none',
										fontWeight: 600,
										color: 'text.secondary',
										borderRadius: '6px',
										'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
									}}
								>
									Mover
								</Button>
							)}
							{batch && (
								<Button
									size="small"
									variant="text"
									onClick={handleWeigh}
									sx={{
										textTransform: 'none',
										fontWeight: 600,
										color: 'text.secondary',
										borderRadius: '6px',
										'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
									}}
								>
									Pesar
								</Button>
							)}
						</Stack>

						<Button
							size="small"
							variant="contained"
							endIcon={<FuseSvgIcon size={15}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>}
							onClick={() => {
								onClose();
								navigate(herdBatchPath(occupant.id));
							}}
							sx={{
								bgcolor: 'primary.main',
								color: 'primary.contrastText',
								px: 2,
								py: 0.75,
								fontWeight: 700,
								borderRadius: '6px',
								textTransform: 'none',
								boxShadow: 'none',
								'&:hover': { bgcolor: 'primary.dark' }
							}}
						>
							Abrir ficha completa
						</Button>
					</Box>
				</>
			)}
		</Drawer>
	);
}
