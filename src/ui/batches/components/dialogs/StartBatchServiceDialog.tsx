import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Stack,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useStartBatchService } from '@/features/batches/hooks/useStartBatchService';
import { isFutureDay } from '@/core/service-orders/domain/rules/orderSheetDates';
import { busyBullProblem } from '@/core/service-orders/domain/rules/bullAvailability';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { useSemenOptions } from '@/features/semen/hooks/useSemenOptions';
import { StartBatchFemalesStep } from './start-service/StartBatchFemalesStep';
import { StartBatchSiresStep } from './start-service/StartBatchSiresStep';
import { StartBatchParametersStep } from './start-service/StartBatchParametersStep';
import AiParametersStep from './start-service/AiParametersStep';
import { useStartServiceWizard } from './start-service/useStartServiceWizard';
import { useStartServicePostpartumRest } from './start-service/useStartServicePostpartumRest';
import BatchQuickTransferDialog from '../details/BatchQuickTransferDialog';
import StartServiceFooter from './start-service/StartServiceFooter';
import ServicePlaceSection from '@/ui/gestation/components/service-place/ServicePlaceSection';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import ServiceVerificationDialog from '@/ui/gestation/components/service-verification/ServiceVerificationDialog';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { useServiceVerification } from '@/ui/gestation/components/service-verification/useServiceVerification';

/** One same empty list: the wizard reacts to a new one, and the closed dialog asks for no caravans. */
const NO_CARAVANS: Caravan[] = [];

interface StartBatchServiceDialogProps {
  open: boolean;
  onClose: () => void;
  batch: { id?: number; name?: string; farm_name?: string } | null;
  onSuccess?: () => void;
  /** Bulls and start day already known (a new order for bulls an ended service left alone). */
  preset?: { maleIds: number[]; startDate: string };
}

/**
 * "Iniciar servicio" (orchestrator): steps by method, validation on click and the mutation. An AI
 * service starting today or earlier goes straight to loading its inseminations (semen S-B, DB3).
 */
export const StartBatchServiceDialog: React.FC<StartBatchServiceDialogProps> = ({ open, onClose, batch, onSuccess, preset }) => {
  const { activeCompanyId } = useCompany();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { data: allCaravans = NO_CARAVANS, isLoading: isLoadingCaravans } = useCaravans(open ? activeCompanyId : null, 'all');
  const semen = useSemenOptions();
  const w = useStartServiceWizard(open, batch?.id, allCaravans);
  const { data: busyBulls } = useBusyBulls(open, w.plannedStartDate);
  const rest = useStartServicePostpartumRest(open, batch?.id, w);
  useEffect(() => {
    if (!open || !preset) return;
    w.setSelectedMaleIds(preset.maleIds);
    w.setPlannedStartDate(preset.startDate);
    // Only when it opens: afterwards the user may change them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const [settingApart, setSettingApart] = useState<number[] | null>(null);
  const startMutation = useStartBatchService(batch?.id);
  const onPlaceStep = w.reviewsPlace && w.activeStep === w.placeStepIndex;
  const isLastStep = w.activeStep === w.steps.length - 1;
  // An insemination or a controlled service has no place to review: only its heifers are asked about.
  const place = useServicePlaceStep({
    enabled: open && (onPlaceStep || (isLastStep && !w.reviewsPlace)),
    batchId: batch?.id,
    startDate: w.plannedStartDate,
    endDate: w.plannedEndDate,
    maleIds: w.selectedMaleIds,
    serviceMethod: w.isAi ? 'AI' : 'NATURAL',
    pickedFemaleIds: w.reviewsPlace ? undefined : w.selectedFemaleIds,
  });

  const submit = () => {
    if (!batch?.id) return;
    startMutation.mutate(
      { id: batch.id, ...w.payload(), ...place.payload(), accept_not_rested: rest.accepted },
      {
        // What the backend objected to is shown on each question of the window.
        onError: (refusal) => {
          verification.takeServerErrors(refusal.fieldErrors);
        },
        onSuccess: (order) => {
          onClose();
          onSuccess?.();
          if (order?.service_method === 'AI' && !isFutureDay(w.plannedStartDate)) {
            navigate(`/gestation/service-orders/${order.id}/inseminations`);
          }
        },
      }
    );
  };
  const verification = useServiceVerification({ place, rest, submit });

  const handleNext = () => {
    // The day is chosen after the bulls: from that step on it is checked against them.
    const busyProblem = !w.isAi && w.activeStep >= 2 ? busyBullProblem(w.selectedMaleIds, busyBulls) : null;
    const error = w.stepError() ?? busyProblem ?? (onPlaceStep ? place.validatePlace() : null);
    if (error) {
      enqueueSnackbar(error, { variant: 'warning' });
      return;
    }
    if (!isLastStep) {
      w.setActiveStep((prev) => prev + 1);
      return;
    }
    verification.start();
  };

  if (!batch) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}>
      <DialogTitle sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ p: 1, bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: '6px', display: 'flex' }}>
            <FuseSvgIcon size={20}>heroicons-outline:fire</FuseSvgIcon>
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: 'section', lineHeight: 1.2 }}>
              Iniciar Servicio: {batch.name}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              El servicio es una orden sobre este lote: no se crea otro lote
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={onClose}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Stepper activeStep={w.activeStep} alternativeLabel>
            {w.steps.map((label) => (
              <Step key={label}>
                <StepLabel>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{label}</Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          {isLoadingCaravans ? (
            <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={32} />
            </Box>
          ) : (
            <>
              {w.activeStep === 0 && (
                <StartBatchFemalesStep
                  batchName={batch.name ?? ''}
                  serviceableFemales={w.serviceableFemales}
                  owingTacto={w.owingTacto}
                  pregnantCount={w.pregnantCount}
                  isControlledService={w.isControlledService}
                  setIsControlledService={w.setIsControlledService}
                  selectedFemaleIds={w.selectedFemaleIds}
                  setSelectedFemaleIds={w.setSelectedFemaleIds}
                  femaleSearch={w.femaleSearch}
                  setFemaleSearch={w.setFemaleSearch}
                  onSetApart={setSettingApart}
                  method={w.method}
                  onMethodChange={w.changeMethod}
                  picksIndividually={w.picksIndividually}
                  postpartumRest={rest.byFemale}
                  semen={
                    w.isAi
                      ? {
                          options: semen.options,
                          byId: semen.byId,
                          planned: w.plannedSemen,
                          plannedStraws: w.plannedStraws,
                          onPlan: (ids, itemId) => w.setPlannedSemen((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, itemId])) })),
                        }
                      : undefined
                  }
                />
              )}

              {!w.isAi && w.activeStep === 1 && (
                <StartBatchSiresStep
                  availableMales={w.availableMales}
                  selectedMaleIds={w.selectedMaleIds}
                  setSelectedMaleIds={w.setSelectedMaleIds}
                  femaleCount={w.exposedCount}
                  maleSearch={w.maleSearch}
                  setMaleSearch={w.setMaleSearch}
                  onDay={w.plannedStartDate}
                />
              )}

              {!w.isAi && w.activeStep === 2 && (
                <StartBatchParametersStep
                  batchName={batch.name ?? ''}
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

              {w.isAi && w.activeStep === 1 && (
                <AiParametersStep
                  batchName={batch.name ?? ''}
                  femaleCount={w.exposedCount}
                  plannedStraws={w.plannedStraws}
                  byId={semen.byId}
                  plannedStartDate={w.plannedStartDate}
                  setPlannedStartDate={w.setPlannedStartDate}
                  observations={w.observations}
                  setObservations={w.setObservations}
                />
              )}
              {onPlaceStep && <ServicePlaceSection step={place} />}
            </>
          )}
        </Stack>
      </DialogContent>

      <StartServiceFooter
        isFirstStep={w.activeStep === 0}
        isLastStep={isLastStep}
        isAi={w.isAi}
        isPending={startMutation.isPending}
        onBack={() => w.setActiveStep((prev) => Math.max(0, prev - 1))}
        onCancel={onClose}
        onNext={handleNext}
      />
      <ServiceVerificationDialog verification={verification} submitLabel="Iniciar servicio" busy={startMutation.isPending} />
      <BatchQuickTransferDialog open={settingApart !== null} onClose={() => setSettingApart(null)} batch={batch} initialSelectedIds={settingApart ?? undefined} />
    </Dialog>
  );
};

export default StartBatchServiceDialog;
