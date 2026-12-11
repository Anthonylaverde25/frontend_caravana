import { useMemo } from 'react';
import {
	Box,
	CircularProgress,
	Dialog,
	DialogContent,
	Stack,
	Step,
	StepLabel,
	Stepper,
	Typography
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useStartBatchService } from '@/features/batches/hooks/useStartBatchService';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { StartBatchSiresStep } from '@/ui/batches/components/dialogs/start-service/StartBatchSiresStep';
import { StartBatchParametersStep } from '@/ui/batches/components/dialogs/start-service/StartBatchParametersStep';
import StartServiceFooter from '@/ui/batches/components/dialogs/start-service/StartServiceFooter';
import PostpartumRestNotice from '@/ui/gestation/components/postpartum-rest/PostpartumRestNotice';
import ServicePlaceSection from '@/ui/gestation/components/service-place/ServicePlaceSection';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import PaddockBatchesStep from './PaddockBatchesStep';
import ReleaseBullsTitle from './ReleaseBullsTitle';
import { useReleaseBullsRest } from './useReleaseBullsRest';
import { PLACE_STEP, RELEASE_STEPS, useReleaseBullsWizard } from './useReleaseBullsWizard';

interface ReleaseBullsDialogProps {
	paddock: PaddockOccupancy | null;
	onClose: () => void;
}

type ServerErrors = { response?: { data?: { errors?: Record<string, string[]> } } };

/**
 * «Soltar toros en el potrero» (orchestrator, Potreros P17/P20): the action starts from the paddock,
 * not from a batch. Every batch marked enters one natural service order where it stands; what else
 * is in the paddock is settled in the place review, as in «Iniciar servicio».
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
	const onPlaceStep = w.activeStep === PLACE_STEP;
	const place = useServicePlaceStep({
		enabled: open && onPlaceStep && w.anchorId !== undefined,
		batchId: w.anchorId,
		startDate: w.plannedStartDate,
		endDate: w.plannedEndDate,
		maleIds: w.selectedMaleIds,
		otherServedBatchIds: w.otherServedIds
	});
	const isLastStep = w.activeStep === RELEASE_STEPS.length - 1;

	const handleNext = () => {
		const error = w.stepError() ?? (onPlaceStep ? place.validate() : null);

		if (error) {
			enqueueSnackbar(error, { variant: 'warning' });
			return;
		}

		if (!isLastStep) {
			w.setActiveStep((prev) => prev + 1);
			return;
		}

		if (rest.blocks) {
			enqueueSnackbar(
				'Hay vientres que no llegan a estar aptos en este servicio: marcá la casilla para incluirlos igual.',
				{
					variant: 'warning'
				}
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

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="lg"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}
		>
			<ReleaseBullsTitle
				paddockName={paddock.name}
				onClose={onClose}
			/>

			<DialogContent sx={{ p: 3 }}>
				<Stack
					spacing={3}
					sx={{ pt: 2 }}
				>
					<Stepper
						activeStep={w.activeStep}
						alternativeLabel
					>
						{RELEASE_STEPS.map((label) => (
							<Step key={label}>
								<StepLabel>
									<Typography
										variant="caption"
										sx={{ fontWeight: 700 }}
									>
										{label}
									</Typography>
								</StepLabel>
							</Step>
						))}
					</Stepper>

					{isLoading ? (
						<Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
							<CircularProgress size={32} />
						</Box>
					) : (
						<>
							{w.activeStep === 0 && (
								<PaddockBatchesStep
									paddockName={paddock.name}
									groups={w.groups}
									selectedBatchIds={w.selectedBatchIds}
									onToggleBatch={w.toggleBatch}
									exposedCount={w.exposedCount}
								/>
							)}
							{w.activeStep === 1 && (
								<StartBatchSiresStep
									availableMales={w.availableMales}
									selectedMaleIds={w.selectedMaleIds}
									setSelectedMaleIds={w.setSelectedMaleIds}
									femaleCount={w.exposedCount}
									maleSearch={w.maleSearch}
									setMaleSearch={w.setMaleSearch}
								/>
							)}
							{w.activeStep === 2 && (
								<StartBatchParametersStep
									batchName={w.servedNames}
									plannedStartDate={w.plannedStartDate}
									setPlannedStartDate={w.setPlannedStartDate}
									plannedEndDate={w.plannedEndDate}
									setPlannedEndDate={w.setPlannedEndDate}
									serviceType={w.serviceType}
									setServiceType={w.setServiceType}
									observations={w.observations}
									setObservations={w.setObservations}
									femaleCount={w.exposedCount}
									maleCount={w.selectedMaleIds.length}
								/>
							)}
							{onPlaceStep && (
								<ServicePlaceSection
									step={place}
									hideChoice
								/>
							)}
							{isLastStep && (
								<PostpartumRestNotice
									females={rest.taken}
									restDays={rest.restDays}
									accepted={rest.accepted}
									onAcceptedChange={rest.setAccepted}
								/>
							)}
						</>
					)}
				</Stack>
			</DialogContent>

			<StartServiceFooter
				isFirstStep={w.activeStep === 0}
				isLastStep={isLastStep}
				isAi={false}
				isPending={startMutation.isPending}
				onBack={() => w.setActiveStep((prev) => Math.max(0, prev - 1))}
				onCancel={onClose}
				onNext={handleNext}
			/>
		</Dialog>
	);
}
