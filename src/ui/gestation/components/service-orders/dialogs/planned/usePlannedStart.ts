import { useEffect, useMemo, useState } from 'react';
import { todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { useFreeFitBulls } from '@/features/gestation/hooks/useFreeFitBulls';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import type { StartPlannedPayload } from '@/core/service-orders/domain/entities/ServiceOrderPayloads';
import type { BullAnswerValue } from '@/core/service-orders/domain/entities/ServicePlace';
import { busyBullProblem } from '@/core/service-orders/domain/rules/bullAvailability';
import {
	type EndAnswer,
	earlyStart,
	openingDay,
	startingBulls,
	unansweredBulls
} from '@/core/service-orders/domain/rules/plannedStart';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';

/**
 * Starting a planned order (P8): the plan is loaded, the differences with today are shown, and a
 * natural service reviews its place (P12) before the bulls go out. AI and controlled service only
 * take the real start date.
 */
export function usePlannedStart(order: ServiceOrder, open: boolean) {
	const [startDate, setDay] = useState(todayLocal());
	// When it starts before its day: whether the planned end stays or moves with it.
	const [endAnswer, setEndAnswer] = useState<EndAnswer | null>(null);
	const [endError, setEndError] = useState<string | null>(null);
	// The answer to each planned bull that is no longer fit: taken out, or replaced.
	const [bullAnswers, setBullAnswers] = useState<Record<number, BullAnswerValue>>({});
	const [differenceErrors, setDifferenceErrors] = useState<Record<string, string>>({});
	const reviewsPlace = order.service_method !== 'AI' && !order.is_controlled_service;

	const early = earlyStart(order.planned_start_date, order.planned_end_date, startDate);

	const answerEnd = (answer: EndAnswer | null) => {
		setEndAnswer(answer);
		setEndError(null);
	};
	// The dates it was answered with are others: it is asked again.
	const setStartDate = (day: string) => {
		setDay(day);
		answerEnd(null);
	};

	const maleIds = useMemo(
		() => startingBulls(order.male_caravan_ids, bullAnswers),
		[order.male_caravan_ids, bullAnswers]
	);

	const place = useServicePlaceStep({ enabled: open && reviewsPlace, serviceOrderId: order.id, startDate, maleIds });
	const differences = place.review.data?.plan_differences ?? [];
	const movedPaddock = differences.find((d) => d.code === 'PADDOCK');

	// Replacements follow the same rule as the bull step of a new service: fit, and not serving in another order.
	const bullOptions = useFreeFitBulls(open && reviewsPlace, startDate);
	const { data: busyBulls } = useBusyBulls(open, startDate);
	// Bulls that still have to leave another service, females awaiting tacto elsewhere: the plan did not go as it was.
	const blockers = (place.review.data?.blockers ?? []).filter((b) => b.code === 'BATCH');
	const pendingTacto = (place.review.data?.warnings ?? []).filter((w) => w.code === 'PENDING_TACTO');

	useEffect(() => {
		if (open) {
			setDay(openingDay(order.planned_start_date, todayLocal()));
			setEndAnswer(null);
			setEndError(null);
			setBullAnswers({});
			setDifferenceErrors({});
		}
	}, [open, order.planned_start_date]);

	// The plan rules by default: when the batch is elsewhere, the service still goes to the planned paddock.
	useEffect(() => {
		const planned = movedPaddock?.planned;

		if (planned && typeof planned === 'object' && place.place.mode === 'WHERE_BATCH_IS')
			place.choose({ mode: 'PADDOCK', paddockId: planned.id });
	}, [movedPaddock]); // eslint-disable-line react-hooks/exhaustive-deps

	const answerBull = (bullId: number, answer: BullAnswerValue) => {
		setBullAnswers((prev) => ({ ...prev, [bullId]: answer }));
		setDifferenceErrors((prev) => {
			const { [`bull:${bullId}`]: _answered, ...rest } = prev;
			return rest;
		});
	};

	/** Checked on the start click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (!startDate) return 'Indicá la fecha real de inicio.';

		if (early && !endAnswer) {
			const missing = 'Elegí cuándo termina el servicio.';
			setEndError(missing);

			return missing;
		}

		const busyProblem = busyBullProblem(maleIds, busyBulls);

		if (!reviewsPlace) return busyProblem;

		const found = unansweredBulls(differences, bullAnswers);
		setDifferenceErrors(found);

		if (Object.keys(found).length > 0) return Object.values(found)[0];

		if (blockers.length > 0) return blockers[0].message;

		if (maleIds.length === 0) return 'La orden se queda sin toros: cambiá alguno por otro toro.';

		return busyProblem;
	};

	const changedBulls = Object.keys(bullAnswers).length > 0;
	const payload = (): StartPlannedPayload => ({
		start_date: startDate,
		...(early && endAnswer === 'SHIFT' ? { end_date: early.shiftedEnd } : {}),
		...(reviewsPlace ? place.payload() : {}),
		...(reviewsPlace && changedBulls ? { male_caravan_ids: maleIds } : {})
	});

	return {
		startDate,
		setStartDate,
		early,
		endAnswer,
		answerEnd,
		endError,
		maleIds,
		bullAnswers,
		answerBull,
		reviewsPlace,
		place,
		differences,
		blockers,
		pendingTacto,
		movedPaddock,
		bullOptions,
		differenceErrors,
		validate,
		payload
	};
}
