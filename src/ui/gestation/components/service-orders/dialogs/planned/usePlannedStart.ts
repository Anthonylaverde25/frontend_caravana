import { useEffect, useMemo, useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { partitionFitSires } from '@/core/caravans/domain/rules/resolveSireAdmission';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import type { BullAnswerValue, BullOption } from '@/ui/gestation/components/service-place/PlanDifferencesPanel';
import { todayLocal } from '../create-order-v2/orderSheetDates';

const isMale = (sex: string | undefined) => sex === 'M' || sex === 'MACHO';

/**
 * Starting a planned order (P8): the plan is loaded, the differences with today are shown, and a
 * natural service reviews its place (P12) before the bulls go out. AI and controlled service only
 * take the real start date.
 */
export function usePlannedStart(order: ServiceOrder, open: boolean) {
	const { activeCompanyId } = useCompany();
	const [startDate, setStartDate] = useState(todayLocal());
	// The answer to each planned bull that is no longer fit: taken out, or replaced.
	const [bullAnswers, setBullAnswers] = useState<Record<number, BullAnswerValue>>({});
	const [differenceErrors, setDifferenceErrors] = useState<Record<string, string>>({});
	const reviewsPlace = order.service_method !== 'AI' && !order.is_controlled_service;

	const maleIds = useMemo(
		() =>
			order.male_caravan_ids.flatMap((id) => {
				const answer = bullAnswers[id];

				if (answer === 'REMOVE') return [];

				return [typeof answer === 'number' ? answer : id];
			}),
		[order.male_caravan_ids, bullAnswers]
	);

	const place = useServicePlaceStep({ enabled: open && reviewsPlace, serviceOrderId: order.id, startDate, maleIds });
	const differences = place.review.data?.plan_differences ?? [];
	const movedPaddock = differences.find((d) => d.code === 'PADDOCK');

	// Replacements follow the same rule as the bull step of a new service: fit, and not serving in another order.
	const { data: caravans = [] } = useCaravans(open && reviewsPlace ? activeCompanyId : null, 'all');
	const { data: bullHealth = [] } = usePreServiceBulls();
	const { data: busyBulls } = useBusyBulls(open && reviewsPlace);
	const bullOptions: BullOption[] = useMemo(() => {
		const males = caravans.filter((c) => isMale(c.sex as string) && isBreedingCandidate(c) && c.id != null);
		const { fit } = partitionFitSires(males, new Map(bullHealth.map((b) => [b.caravan_id, b])));

		return fit.filter((c) => !busyBulls?.has(c.id!)).map((c) => ({ id: c.id!, tag: c.identification }));
	}, [caravans, bullHealth, busyBulls]);

	useEffect(() => {
		if (open) {
			setStartDate(order.planned_start_date < todayLocal() ? order.planned_start_date : todayLocal());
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

		if (!reviewsPlace) return null;

		const found: Record<string, string> = {};
		differences.forEach((d) => {
			if (d.code === 'BULL_NOT_FIT' && d.bull && bullAnswers[d.bull.id] === undefined)
				found[`bull:${d.bull.id}`] = 'Sacalo de la orden o cambialo por otro toro.';
		});
		setDifferenceErrors(found);

		if (Object.keys(found).length > 0) return Object.values(found)[0];

		if (maleIds.length === 0) return 'La orden se queda sin toros: cambiá alguno por otro toro.';

		return place.validate();
	};

	const changedBulls = Object.keys(bullAnswers).length > 0;
	const payload = () =>
		reviewsPlace ? { ...place.payload(), ...(changedBulls ? { male_caravan_ids: maleIds } : {}) } : {};

	return {
		startDate,
		setStartDate,
		maleIds,
		bullAnswers,
		answerBull,
		reviewsPlace,
		place,
		differences,
		movedPaddock,
		bullOptions,
		differenceErrors,
		validate,
		payload
	};
}
