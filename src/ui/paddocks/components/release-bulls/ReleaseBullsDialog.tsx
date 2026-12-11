import { useMemo } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useStartBatchService } from '@/features/batches/hooks/useStartBatchService';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import ReleaseBullsBatchesSection from './ReleaseBullsBatchesSection';
import ReleaseBullsSiresSection from './ReleaseBullsSiresSection';
import ReleaseBullsSummaryPanel from './ReleaseBullsSummaryPanel';
import ReleaseBullsTitle from './ReleaseBullsTitle';
import { useReleaseBullsRest } from './useReleaseBullsRest';
import { useReleaseBullsWizard } from './useReleaseBullsWizard';

interface ReleaseBullsDialogProps {
	paddock: PaddockOccupancy | null;
	onClose: () => void;
}

type ServerErrors = { response?: { data?: { errors?: Record<string, string[]> } } };

/**
 * «Soltar toros en el potrero» (Potreros P17/P20): single two-column operational sheet.
 * Left: batches of the paddock and fit bulls to release. Right: live summary, parameters,
 * place review, and postpartum rest checks. All business rules remain untouched in the hooks.
 */
export default function ReleaseBullsDialog({ paddock, onClose }: ReleaseBullsDialogProps) {
	const open = paddock !== null;
	const { activeCompanyId } = useCompany();
	const { enqueueSnackbar } = useSnackbar();
	const { data: allCaravans = [], isLoading } = useCaravans(open ? activeCompanyId : null, 'all');
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const batches = useMemo(() => (Array.isArray(batchData) ? batchData : []), [batchData]);
	const w = useReleaseBullsWizard(open, paddock, batches, allCaravans);
	const rest = useReleaseBullsRest(open, w);
	const startMutation = useStartBatchService(w.anchorId, paddock ? `Toros soltados en ${paddock.name}` : undefined);

	const place = useServicePlaceStep({
		enabled: open && w.anchorId !== undefined && w.selectedMaleIds.length > 0,
		batchId: w.anchorId,
		startDate: w.plannedStartDate,
		endDate: w.plannedEndDate,
		maleIds: w.selectedMaleIds,
		otherServedBatchIds: w.otherServedIds
	});

	const hasServableGroups = w.groups.some((g) => g.blockedBy === null && g.empty.length > 0);

	const handleSubmit = () => {
		const error = !hasServableGroups
			? 'Ningún lote del potrero puede entrar a un servicio.'
			: w.exposedCount === 0
				? 'Marcá al menos un lote con vientres vacíos.'
				: w.selectedMaleIds.length === 0
					? 'Seleccioná al menos un toro.'
					: !w.plannedStartDate
						? 'Indicá la fecha de inicio del servicio.'
						: place.validate();

		if (error) {
			enqueueSnackbar(error, { variant: 'warning' });
			return;
		}

		if (rest.blocks) {
			enqueueSnackbar(
				'Hay vientres que no llegan a estar aptos en este servicio: marcá la casilla para incluirlos igual.',
				{ variant: 'warning' }
			);
			return;
		}

		startMutation.mutate(
			{ id: w.anchorId, ...w.payload(), ...place.payload(), accept_not_rested: rest.accepted },
			{
				// The groups the backend objected to are shown on each block of the review.
				onError: (err: unknown) =>
					place.decisions.takeServerErrors((err as ServerErrors)?.response?.data?.errors),
				onSuccess: () => onClose()
			}
		);
	};

	if (!paddock) return null;

	const bullCount = w.selectedMaleIds.length;
	const submitLabel = startMutation.isPending
		? 'Iniciando servicio…'
		: bullCount > 0
			? `Soltar ${bullCount} ${bullCount === 1 ? 'toro' : 'toros'}`
			: 'Iniciar servicio';

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="lg"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<ReleaseBullsTitle
				paddockName={paddock.name}
				onClose={onClose}
			/>

			<DialogContent sx={{ p: 0 }}>
				{isLoading ? (
					<Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
						<CircularProgress size={32} />
					</Box>
				) : (
					<Box
						sx={(theme) => ({
							display: 'flex',
							flexDirection: 'column',
							[theme.breakpoints.up('md')]: {
								flexDirection: 'row',
								maxHeight: '72vh',
								minHeight: 480
							}
						})}
					>
						<Box
							sx={(theme) => ({
								flex: '1 1 60%',
								minWidth: 0,
								p: 3,
								overflowY: 'auto',
								borderBottom: `1px solid ${theme.palette.divider}`,
								[theme.breakpoints.up('md')]: {
									borderBottom: 'none',
									borderRight: `1px solid ${theme.palette.divider}`
								}
							})}
						>
							<Stack spacing={3}>
								<ReleaseBullsBatchesSection
									paddockName={paddock.name}
									groups={w.groups}
									selectedBatchIds={w.selectedBatchIds}
									onToggleBatch={w.toggleBatch}
								/>
								<ReleaseBullsSiresSection
									availableMales={w.availableMales}
									selectedMaleIds={w.selectedMaleIds}
									setSelectedMaleIds={w.setSelectedMaleIds}
									maleSearch={w.maleSearch}
									setMaleSearch={w.setMaleSearch}
								/>
							</Stack>
						</Box>

						<Box
							sx={(theme) => ({
								flex: '0 0 380px',
								maxWidth: '100%',
								p: 2.5,
								overflowY: 'auto',
								bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#F8FAFC',
								[theme.breakpoints.up('lg')]: {
									flex: '0 0 420px'
								}
							})}
						>
							<ReleaseBullsSummaryPanel
								wizard={w}
								place={place}
								rest={rest}
							/>
						</Box>
					</Box>
				)}
			</DialogContent>

			<DialogActions
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					justifyContent: 'space-between'
				}}
			>
				<Button
					variant="text"
					onClick={onClose}
					disabled={startMutation.isPending}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={handleSubmit}
					disabled={startMutation.isPending}
					startIcon={
						startMutation.isPending ? (
							<CircularProgress
								size={16}
								color="inherit"
							/>
						) : (
							<FuseSvgIcon size={18}>heroicons-outline:check-circle</FuseSvgIcon>
						)
					}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 700,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					{submitLabel}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
