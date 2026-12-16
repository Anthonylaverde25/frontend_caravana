import { forwardRef, ReactElement, Ref, useMemo } from 'react';
import { Box, CircularProgress, Dialog, Slide, Stack } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import { useSnackbar } from 'notistack';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useStartBatchService } from '@/features/batches/hooks/useStartBatchService';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import ServiceVerificationDialog from '@/ui/gestation/components/service-verification/ServiceVerificationDialog';
import { useServiceVerification } from '@/ui/gestation/components/service-verification/useServiceVerification';
import ReleaseBullsBatchesSection from './ReleaseBullsBatchesSection';
import ReleaseBullsContextCard from './ReleaseBullsContextCard';
import ReleaseBullsServiceCard from './ReleaseBullsServiceCard';
import ReleaseBullsSiresSection from './ReleaseBullsSiresSection';
import ReleaseBullsStatus from './ReleaseBullsStatus';
import { useReleaseBullsRest } from './useReleaseBullsRest';
import { useReleaseBullsWizard } from './useReleaseBullsWizard';

interface ReleaseBullsDialogProps {
	paddock: PaddockOccupancy | null;
	onClose: () => void;
}

const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: ReactElement }, ref: Ref<unknown>) {
	return (
		<Slide
			direction="up"
			ref={ref}
			{...props}
		/>
	);
});

type ServerErrors = {
	response?: { data?: { errors?: Record<string, string[]> } };
};

/**
 * «Soltar toros en el potrero» (Potreros P17/P20), full screen like the other entry sheets.
 * Left: the paddock, the dates of the service and where it stands. Right: the sheets worked on,
 * batches and bulls. Who else would be with the bulls, and who calved too recently, is asked in the
 * verification window on the start click. The business rules live in the hooks.
 */
function ReleaseBullsSheet({ paddock, onClose }: { paddock: PaddockOccupancy; onClose: () => void }) {
	const { activeCompanyId } = useCompany();
	const { enqueueSnackbar } = useSnackbar();
	const { data: allCaravans = [], isLoading } = useCaravans(activeCompanyId, 'all');
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const batches = useMemo(() => (Array.isArray(batchData) ? batchData : []), [batchData]);
	const w = useReleaseBullsWizard(paddock, batches, allCaravans);
	const rest = useReleaseBullsRest(true, w);
	const startMutation = useStartBatchService(w.anchorId, `Toros soltados en ${paddock.name}`);

	const place = useServicePlaceStep({
		enabled: w.anchorId !== undefined && w.selectedMaleIds.length > 0,
		batchId: w.anchorId,
		startDate: w.plannedStartDate,
		endDate: w.plannedEndDate,
		maleIds: w.selectedMaleIds,
		otherServedBatchIds: w.otherServedIds
	});

	const submit = () =>
		startMutation.mutate(
			{
				id: w.anchorId,
				...w.payload(),
				...place.payload(),
				accept_not_rested: rest.accepted
			},
			{
				// What the backend objected to is shown on each question of the window.
				onError: (err: unknown) => {
					verification.takeServerErrors((err as ServerErrors)?.response?.data?.errors);
				},
				onSuccess: () => onClose()
			}
		);
	const verification = useServiceVerification({ place, rest, submit });

	const handleSubmit = () => {
		if (w.missing) enqueueSnackbar(w.missing, { variant: 'warning' });
		else verification.start();
	};

	const bullCount = w.selectedMaleIds.length;
	const submitLabel = startMutation.isPending
		? 'Iniciando servicio…'
		: bullCount > 0
			? `Soltar ${bullCount} ${bullCount === 1 ? 'toro' : 'toros'}`
			: 'Iniciar servicio';

	return (
		<Dialog
			fullScreen
			open
			onClose={onClose}
			TransitionComponent={SlideUp}
			PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}
		>
			<FullScreenEntryBar
				title={`Soltar toros · ${paddock.name}`}
				subtitle="Marcá los lotes que entran y los toros que salen. Al soltarlos se abre la orden de servicio."
				primaryLabel={submitLabel}
				primaryIcon="heroicons-outline:check"
				busy={startMutation.isPending}
				onClose={onClose}
				onPrimary={handleSubmit}
			/>

			{isLoading ? (
				<Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
					<CircularProgress size={32} />
				</Box>
			) : (
				<Box
					sx={{
						flex: 1,
						minHeight: 0,
						overflow: 'auto',
						p: { xs: 2, md: 3 },
						display: 'grid',
						gridTemplateColumns: {
							xs: 'minmax(0, 1fr)',
							lg: '340px minmax(0, 1fr)'
						},
						gap: 2.5,
						alignItems: 'start'
					}}
				>
					<Stack spacing={2.5}>
						<ReleaseBullsContextCard paddock={paddock} />
						<ReleaseBullsServiceCard wizard={w} />
						<ReleaseBullsStatus
							missing={w.missing}
							place={place}
						/>
					</Stack>

					<Stack
						spacing={2.5}
						sx={{ minWidth: 0 }}
					>
						<ReleaseBullsBatchesSection
							wizard={w}
							paddockId={paddock.id}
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
			)}
			<ServiceVerificationDialog
				verification={verification}
				submitLabel={submitLabel}
				busy={startMutation.isPending}
			/>
		</Dialog>
	);
}

/**
 * «Soltar toros» of a paddock. The sheet lives only while it is open, so each time it starts
 * clean: no bull, search or note left over from the paddock opened before.
 */
export default function ReleaseBullsDialog({ paddock, onClose }: ReleaseBullsDialogProps) {
	if (!paddock) return null;

	return (
		<ReleaseBullsSheet
			key={paddock.id}
			paddock={paddock}
			onClose={onClose}
		/>
	);
}
