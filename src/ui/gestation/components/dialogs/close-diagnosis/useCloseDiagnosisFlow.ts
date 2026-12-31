import { useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import { useCloseServiceOrder } from '@/features/gestation/hooks/useCloseServiceOrder';
import { type ServiceOrder, batchesWithBullsIds } from '@/features/gestation/hooks/useServiceOrders';
import { todayIso } from '@/ui/gestation/utils/reproductiveVerdict';
import { notifyConceptionWarnings } from '@/ui/gestation/utils/conceptionWarnings';
import { useServiceOrderBullOrigins } from '@/features/gestation/hooks/useServiceOrderBullOrigins';
import { useClosingQuestions } from '@/features/gestation/hooks/useClosingQuestions';
import { useBreedingAnswers } from '../../breeding-step/useBreedingAnswers';
import { type DiagnosisEntryState, toPayload } from '@/core/service-orders/domain/rules/diagnosisEntry';
import { useDiagnosisRoundContext } from '../../diagnosis-entry/useDiagnosisRoundContext';
import { useNotInseminated } from '../../insemination-entry/useNotInseminated';
import { useConceptionOrigins } from './useConceptionOrigins';
import {
	ClosingIncompleteError,
	ClosingRejectedError,
	PendingDiagnosesError
} from '@/core/service-orders/domain/errors/ClosingErrors';
import {
	type BullHome,
	bullDestination,
	bullsApart,
	destinationPerBull,
	sharedHome
} from '@/core/service-orders/domain/rules/bullReturn';
import { closingDayProblem, lastTactoDate } from '@/core/service-orders/domain/rules/closingDay';
import {
	BREEDING_MISSING,
	CONCEPTION_MISSING,
	type ClosingDecisions,
	decisionsProblem,
	projectClosing
} from '@/core/service-orders/domain/rules/closing';

export type CloseStep = 'confirm' | 'bulls' | 'breeding';

const NO_ENTRIES: DiagnosisEntryState = {};

interface CloseFlowOptions {
	/** Verdicts stated in "Cargar tacto" (close mode): sent with the closing, in the same request. */
	entries?: DiagnosisEntryState;
	/** The day of those verdicts, which is the closing day. Without verdicts it is chosen here. */
	closingDate?: string;
	onDone: () => void;
	/** The backend found females still pending on the closing day. */
	onPending: (femaleIds: number[], message: string) => void;
}

/**
 * State and actions of "Cerrar orden": 1) read-only confirmation, 2) the bulls (only while they
 * are still in the batch), 3) how the pregnant ones in Recría become Cría. The missing verdicts were loaded before, in "Cargar tacto"; everything
 * is sent at once.
 */
export function useCloseDiagnosisFlow(
	order: ServiceOrder,
	{ entries = NO_ENTRIES, closingDate, onDone, onPending }: CloseFlowOptions
) {
	const { enqueueSnackbar } = useSnackbar();
	const { activeEmployeeId } = useCompany();
	const ctx = useDiagnosisRoundContext(order);
	const closeMutation = useCloseServiceOrder();

	const [step, setStep] = useState<CloseStep>('confirm');
	const [stated, setStated] = useState<ClosingDecisions>(() => ({
		closingDate: closingDate ?? todayIso(),
		observations: '',
		emptiesTargets: {},
		bullAction: null,
		bullDestinationBatchId: null,
		scheduledMovementDate: closingDate ?? todayIso(),
		remainingAction: null,
		remainingTargetBatchId: null,
		completedByEmployeeId: activeEmployeeId ?? order.completed_by?.id ?? order.assignee?.id ?? null
	}));

	// AI (semen S-B): the never inseminated are neither scanned nor counted (IA12); they only get an optional note.
	const females = useMemo(() => (ctx.diagnosis?.females ?? []).filter((f) => !f.is_not_inseminated), [ctx.diagnosis]);
	const notInseminated = useNotInseminated(order);
	const needsBullDecision = order.status === 'APPROVED' && ctx.activeBullIds.length > 0;
	const { data: origins } = useServiceOrderBullOrigins(order.id, needsBullDecision);
	const homes: BullHome[] = ctx.bulls
		.filter((bull) => ctx.activeBullIds.includes(bull.id))
		.map((bull) => ({
			bullId: bull.id,
			identification: bull.identification,
			batchId: origins?.get(bull.id)?.batch_id ?? null,
			batchName: origins?.get(bull.id)?.batch_name ?? null
		}));
	const forAll = ctx.bullDestinationsFor(homes.map((bull) => bull.bullId));
	const forEach = homes.flatMap((bull) => ctx.bullDestinationsFor([bull.bullId]));
	const idsOf = (batches: { id: number }[]) => batches.map((batch) => batch.id);
	const home = sharedHome(homes, idsOf(forAll));
	const apart = bullsApart(homes);
	/** What the user stated, with the batch each bull came from while no other was chosen. */
	const decisions: ClosingDecisions = {
		...stated,
		bullDestinationBatchId: bullDestination(stated.bullAction, stated.bullDestinationBatchId, home),
		bullDestinations: destinationPerBull(stated.bullAction, homes, idsOf(forEach), stated.bullDestinations)
	};
	const diagnoses = useMemo(() => toPayload(entries).diagnoses, [entries]);
	const questions = useClosingQuestions(order.id, decisions.closingDate, diagnoses);
	const conception = useConceptionOrigins(questions.conception);
	const breeding = useBreedingAnswers(questions.breeding);
	const projection = useMemo(
		() => projectClosing(females, entries, decisions.closingDate, batchesWithBullsIds(order), conception.beforeIds),
		[females, entries, decisions.closingDate, order, conception.beforeIds]
	);

	const lastTacto = useMemo(() => lastTactoDate(females, entries), [females, entries]);

	const steps: CloseStep[] = [
		'confirm',
		...(needsBullDecision ? ['bulls' as const] : []),
		...(questions.breeding.length > 0 ? ['breeding' as const] : [])
	];
	const position = Math.max(0, steps.indexOf(step));

	/** Who stays with the bulls is decided with them; otherwise, each empty next to its own batch. */
	const keepsBulls = needsBullDecision && decisions.bullAction !== 'MOVE_NOW';
	const breedingBatchIds = questions.breeding.map((question) => question.batch_id);
	const empties = {
		breeding: keepsBulls
			? []
			: projection.emptiesByBatch.filter((group) => breedingBatchIds.includes(group.batchId)),
		others: projection.emptiesByBatch.filter((group) => !breedingBatchIds.includes(group.batchId))
	};

	const updateDecisions = (patch: Partial<ClosingDecisions>) => setStated((prev) => ({ ...prev, ...patch }));

	/** The confirmation step is complete: a day from the last tacto on, and when they got pregnant. */
	const confirmed = (): boolean => {
		const day = closingDayProblem(decisions.closingDate, lastTacto, needsBullDecision);

		if (day !== null) {
			enqueueSnackbar(day, { variant: 'warning' });
			return false;
		}

		if (conception.validate()) return true;

		enqueueSnackbar(CONCEPTION_MISSING, { variant: 'warning' });
		return false;
	};

	const bullsDecided = (): boolean => {
		const problem = decisionsProblem(decisions, needsBullDecision, projection, apart);

		if (problem) enqueueSnackbar(problem, { variant: 'warning' });

		return problem === null;
	};

	const breedingAnswered = (): boolean => {
		if (breeding.validate()) return true;

		enqueueSnackbar(BREEDING_MISSING, { variant: 'warning' });
		return false;
	};

	const next = () => {
		if (step === 'confirm' ? confirmed() : bullsDecided()) setStep(steps[position + 1]);
	};

	/** Pending females go back to "Cargar tacto"; a refused answer is flagged on its own step. */
	const tellRefusal = async (error: unknown) => {
		if (error instanceof PendingDiagnosesError) {
			onPending(error.femaleIds, error.message);
			return;
		}

		if (error instanceof ClosingIncompleteError) {
			enqueueSnackbar(error.message, { variant: 'warning' });
			return;
		}

		if (!(error instanceof ClosingRejectedError)) {
			enqueueSnackbar('No se pudo cerrar la orden.', { variant: 'error' });
			return;
		}

		if (conception.flag(error.fieldErrors)) setStep('confirm');

		if (breeding.flag(error.fieldErrors)) {
			// The herd may have changed since it was asked: the block is read again.
			await questions.refetch();
			setStep('breeding');
		}

		enqueueSnackbar(error.message, { variant: error.isBusinessRule ? 'warning' : 'error' });
	};

	const submit = async () => {
		if (!confirmed() || !bullsDecided() || !breedingAnswered()) return;

		try {
			const result = await closeMutation.mutateAsync({
				orderId: order.id,
				closing: {
					entries,
					decisions,
					lastTacto,
					needsBullDecision,
					bullsApart: apart,
					projection,
					conception: { questions: questions.conception, answers: conception.answers },
					breeding: { questions: questions.breeding, drafts: breeding.drafts },
					notInseminated: notInseminated.payload()
				}
			});
			const extras = [
				result.continuation_order && `continúa en la orden ${result.continuation_order.code}`,
				result.transfer_order && `traslado de toros programado (${result.transfer_order.code})`
			].filter(Boolean);
			const passed = (result.breeding_steps ?? []).map((item) => ` ${item.message}`).join('');
			enqueueSnackbar(
				`Orden ${order.code} cerrada con su diagnóstico${extras.length ? `: ${extras.join(', ')}` : ''}.${passed}`,
				{
					variant: 'success'
				}
			);
			notifyConceptionWarnings(enqueueSnackbar, result.conception_warnings ?? []);
			onDone();
		} catch (error) {
			await tellRefusal(error);
		}
	};

	return {
		ctx,
		step: steps[position],
		steps,
		isFirstStep: position === 0,
		isLastStep: position === steps.length - 1,
		back: () => setStep(steps[position - 1]),
		next,
		isLoadingQuestions: questions.isLoading,
		conception,
		breeding,
		empties,
		decisions,
		updateDecisions,
		projection,
		needsBullDecision,
		bullReturn: {
			homes,
			home,
			apart,
			// A transfer to the batch they are counted in would be refused.
			options: decisions.bullAction === 'SCHEDULE' ? forAll.filter((b) => b.id !== home) : forAll,
			optionsFor: (bullId: number) => ctx.bullDestinationsFor([bullId])
		},
		/** The closing day can be chosen only when no verdicts came with it. */
		canChooseDate: closingDate === undefined,
		/** The first day it can be closed on; null without any tacto. */
		lastTacto,
		submit,
		notInseminated,
		isSubmitting: closeMutation.isPending
	};
}
