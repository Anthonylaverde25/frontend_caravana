import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { SavedServiceOrder } from '@/core/service-orders/domain/entities/ServiceOrderPayloads';
import { ServiceOrderRejectedError } from '@/core/service-orders/domain/errors/ServiceOrderErrors';
import { lotHasPlace } from '@/core/service-orders/domain/rules/servicePlace';
import type { LotFemales, OrderSheetMode, ServiceMethodType } from '@/core/service-orders/domain/entities/OrderSheet';
import { isFutureDay } from '@/core/service-orders/domain/rules/orderSheetDates';
import { buildIssuePayload, buildRegisterPayload } from '@/core/service-orders/domain/rules/orderSheetPayload';
import { orderSheetProblems, serverErrorLines } from '@/core/service-orders/domain/rules/orderSheetProblems';
import {
	useBusyBulls,
	useIssueServiceOrders,
	useRegisterServiceOrders
} from '@/features/gestation/hooks/useServiceOrderIssuance';
import { OrderSelection } from './useCreateOrderV2Wizard';
import { OrderSheetDetails } from './useOrderSheetDetails';
import type { OrderPostpartumRest } from './useOrderPostpartumRest';
import type { LotPlaces } from './useLotPlaces';

interface OrderSheetFlowParams {
	open: boolean;
	mode: OrderSheetMode;
	type: ServiceMethodType;
	selection: OrderSelection;
	details: OrderSheetDetails;
	batches: Batch[];
	femalesByBatch: Map<number, LotFemales>;
	postpartumRest: OrderPostpartumRest;
	places: LotPlaces;
	onClose: () => void;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Validation on click, the confirmation over the sheet, and the single request that saves every batch or none. */
export function useOrderSheetFlow({
	open,
	mode,
	type,
	selection,
	details,
	batches,
	femalesByBatch,
	postpartumRest,
	places,
	onClose
}: OrderSheetFlowParams) {
	const { enqueueSnackbar } = useSnackbar();
	const navigate = useNavigate();
	const issue = useIssueServiceOrders();
	const register = useRegisterServiceOrders();
	const [confirming, setConfirming] = useState(false);
	const { data: busyBulls } = useBusyBulls(open && mode === 'issue', details.startDate);

	const lots = Array.from(selection.selectedBatches.values());
	const planned = mode === 'issue' && isFutureDay(details.startDate);
	/** The batches whose place is asked on the sheet: natural service with every empty female. The rest only answer about their heifers. */
	const placeLots = mode === 'issue' ? lots.filter((lot) => lotHasPlace(type, lot)) : [];
	const problems = orderSheetProblems({ mode, type, lots, batches, femalesByBatch, details, busyBulls });

	useEffect(() => {
		setConfirming(false);
	}, [open]);

	const submitLabel =
		mode === 'register'
			? `Registrar ${plural(lots.length, 'orden', 'órdenes')}`
			: planned
				? `Planificar ${plural(lots.length, 'orden', 'órdenes')}`
				: `Iniciar ${plural(lots.length, 'servicio', 'servicios')}`;

	/** An AI service that already started goes on to load its inseminations, when it is only one. */
	const finish = (orders: SavedServiceOrder[], successMessage: string, warnings: string[] = []) => {
		enqueueSnackbar(successMessage, { variant: 'success' });
		warnings.forEach((warning) => enqueueSnackbar(warning, { variant: 'warning' }));
		onClose();

		if (type === 'AI' && !planned && orders.length === 1) {
			navigate(`/gestation/service-orders/${orders[0].id}/inseminations`);
		}
	};

	const submit = async () => {
		if (mode === 'issue' && postpartumRest.blocks) {
			enqueueSnackbar('Hay vientres que no llegan a estar aptos en este servicio: marcá la casilla para incluirlos igual, o sacalos del lote.', {
				variant: 'warning'
			});
			return;
		}

		const unanswered = mode === 'issue' ? places.validateAnswers(lots) : null;

		if (unanswered) {
			enqueueSnackbar(unanswered, { variant: 'warning' });
			return;
		}

		details.setErrors({});
		try {
			if (mode === 'register') {
				const orders = await register.mutateAsync(buildRegisterPayload(type, lots, details));
				finish(
					orders,
					`${plural(orders.length, 'orden registrada', 'órdenes registradas')}: ${orders.map((o) => o.code).join(', ')}`
				);
			} else {
				const result = await issue.mutateAsync(
					buildIssuePayload(type, lots, details, postpartumRest.accepted, places.payloadOf)
				);
				const codes = result.orders.map((o) => o.code).join(', ');
				finish(
					result.orders,
					result.planned
						? `${plural(result.orders.length, 'orden planificada', 'órdenes planificadas')}: ${codes}`
						: `${plural(result.orders.length, 'servicio iniciado', 'servicios iniciados')}: ${codes}`,
					result.warnings
				);
			}
		} catch (error) {
			if (!(error instanceof ServiceOrderRejectedError)) throw error;

			const errors = error.fieldErrors;
			details.setErrors(errors);
			const asksAgain = places.takeServerErrors(lots, errors);
			enqueueSnackbar(error.reason ?? 'No se pudo guardar la orden.', { variant: 'error' });

			// A question is answered right here; anything else is corrected on the sheet, where it shows in red.
			if (Object.keys(errors).length > 0 && !asksAgain) setConfirming(false);
		}
	};

	const proceed = () => {
		if (problems.length > 0) {
			enqueueSnackbar(problems[0], { variant: 'warning' });
			return;
		}

		const placeProblem = places.validate(placeLots);

		if (placeProblem) {
			enqueueSnackbar(placeProblem, { variant: 'warning' });
			return;
		}

		setConfirming(true);
	};

	return {
		lots,
		placeLots,
		planned,
		problems,
		confirming,
		proceed,
		cancelConfirm: () => setConfirming(false),
		submit,
		submitLabel,
		busy: issue.isPending || register.isPending,
		errorLines: serverErrorLines(details.errors, lots)
	};
}
