import { useEffect, useMemo, useState } from 'react';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { ServiceType, StartBatchServicePayload } from '@/core/service-orders/domain/entities/BatchService';
import {
  batchServiceFemales,
  breedingMales,
  buildAiStart,
  buildNaturalStart,
  initiallyPicked,
  NO_BULLS,
  NO_FEMALES,
  NO_START_DAY,
  plannedStrawsOf,
  serviceTypeFor,
} from '@/core/service-orders/domain/rules/batchService';
import { daysFromTodayLocal, todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { PendingTactoFemale, usePendingTactoFemales } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { useServicePeriod } from '@/ui/gestation/hooks/useServicePeriod';

export type ServiceMethod = 'NATURAL' | 'AI';

const NATURAL_STEPS = ['Vientres del Lote', 'Selección de Torada', 'Parámetros del Servicio'];
/** A loose natural service also says where the bulls go out and what stands there (Potreros P12). */
const LOOSE_NATURAL_STEPS = [...NATURAL_STEPS, 'Lugar del servicio'];
const AI_STEPS = ['Vientres y semen', 'Fecha y observaciones'];

const NOBODY: ReadonlyMap<number, PendingTactoFemale> = new Map();

/**
 * State of "Iniciar servicio" (semen S-B, DB12): the method picks the steps. A natural service keeps
 * its three steps; an AI one has two, picks females one by one and plans the semen of each.
 */
export function useStartServiceWizard(open: boolean, batchId: number | undefined, allCaravans: Caravan[]) {
  const [method, setMethod] = useState<ServiceMethod>('NATURAL');
  const [activeStep, setActiveStep] = useState(0);
  const [isControlledService, setIsControlledService] = useState(false);
  const [selectedFemaleIds, setSelectedFemaleIds] = useState<number[]>([]);
  const [selectedMaleIds, setSelectedMaleIds] = useState<number[]>([]);
  const [plannedSemen, setPlannedSemen] = useState<Record<number, number | null>>({});
  const [femaleSearch, setFemaleSearch] = useState('');
  const [maleSearch, setMaleSearch] = useState('');
  const {
    start: plannedStartDate,
    end: plannedEndDate,
    setStart: setPlannedStartDate,
    setEnd: setPlannedEndDate,
  } = useServicePeriod(todayLocal(), daysFromTodayLocal(90));
  const [serviceType, setServiceType] = useState<ServiceType>('multi');
  const [observations, setObservations] = useState('');
  const { data: owingTacto = NOBODY } = usePendingTactoFemales(open);

  const isAi = method === 'AI';
  const picksIndividually = isAi || isControlledService;
  // Controlled service and AI pick their females one by one: no place review.
  const reviewsPlace = !picksIndividually;
  const steps = isAi ? AI_STEPS : reviewsPlace ? LOOSE_NATURAL_STEPS : NATURAL_STEPS;
  const placeStepIndex = reviewsPlace ? LOOSE_NATURAL_STEPS.length - 1 : -1;

  const { serviceable: serviceableFemales, leftOut } = useMemo(() => batchServiceFemales(allCaravans, batchId), [allCaravans, batchId]);
  const availableMales = useMemo(() => breedingMales(allCaravans), [allCaravans]);

  useEffect(() => {
    if (open) {
      setActiveStep(0);
      setMethod('NATURAL');
      setIsControlledService(false);
      setPlannedSemen({});
    }
  }, [open, batchId]);

  useEffect(() => {
    setSelectedFemaleIds(initiallyPicked(serviceableFemales, owingTacto));
  }, [serviceableFemales, owingTacto]);

  useEffect(() => {
    setServiceType(serviceTypeFor(selectedMaleIds.length, serviceType));
  }, [selectedMaleIds.length, serviceType]);

  const changeMethod = (next: ServiceMethod) => {
    setMethod(next);
    setActiveStep(0);
  };

  const exposedCount = picksIndividually ? selectedFemaleIds.length : serviceableFemales.length;

  const plannedStraws = useMemo(() => plannedStrawsOf(selectedFemaleIds, plannedSemen), [plannedSemen, selectedFemaleIds]);

  // The primary button is never disabled for missing data: it validates on click.
  const stepError = (): string | null => {
    if (activeStep === 0 && exposedCount === 0) return NO_FEMALES;
    if (!isAi && activeStep === 1 && selectedMaleIds.length === 0) return NO_BULLS;
    // The date step: the last of AI, the parameters of a natural service (the place comes after it).
    const dateStep = isAi ? steps.length - 1 : 2;
    if (activeStep === dateStep && !plannedStartDate) return NO_START_DAY;
    return null;
  };

  const payload = (): StartBatchServicePayload =>
    isAi
      ? buildAiStart({ femaleIds: selectedFemaleIds, plannedSemen, startDate: plannedStartDate, observations })
      : buildNaturalStart({
          bullIds: selectedMaleIds,
          pickedFemaleIds: isControlledService ? selectedFemaleIds : null,
          startDate: plannedStartDate,
          endDate: plannedEndDate,
          serviceType,
          observations,
        });

  return {
    method, changeMethod, isAi, picksIndividually, reviewsPlace, placeStepIndex, steps, activeStep, setActiveStep,
    isControlledService, setIsControlledService, selectedFemaleIds, setSelectedFemaleIds,
    selectedMaleIds, setSelectedMaleIds, plannedSemen, setPlannedSemen, plannedStraws,
    femaleSearch, setFemaleSearch, maleSearch, setMaleSearch,
    plannedStartDate, setPlannedStartDate, plannedEndDate, setPlannedEndDate,
    serviceType, setServiceType, observations, setObservations,
    serviceableFemales, owingTacto, availableMales, pregnantCount: leftOut,
    exposedCount, stepError, payload,
  };
}

export type StartServiceWizard = ReturnType<typeof useStartServiceWizard>;
