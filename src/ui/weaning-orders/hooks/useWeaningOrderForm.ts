import { useCallback, useMemo, useState } from 'react';
import type {
	CalfDraft,
	DestinationDraft,
	SourceOrder,
	WeaningDeclaration,
	WeaningFormHeader,
	WeaningFormMode
} from '@/core/weaning-orders/domain/entities/WeaningDeclaration';
import type {
	WeaningDestinationMode,
	WeaningOrder,
	WeaningOrderCategoryMode
} from '@/core/weaning-orders/domain/entities/WeaningOrder';
import { declarationOfDraft, declarationOfPending } from '@/core/weaning-orders/domain/rules/declarationOfOrder';
import {
	activeDestinations as activeDestinationsOf,
	newDestination
} from '@/core/weaning-orders/domain/rules/destinations';
import { emptyCalf } from '@/core/weaning-orders/domain/rules/weaningPayloads';
import { weaningProblems } from '@/core/weaning-orders/domain/rules/weaningProblems';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';

export type { CalfDraft, DestinationDraft, WeaningFormHeader, WeaningFormMode };

/**
 * What the "Nueva orden de destete" / "Registrar destete" dialog declares, carried to the
 * confirmation and back ("Editar"). Partos only sends the calves.
 */
export interface WeaningOrderStart extends Partial<WeaningDeclaration> {
	/** The draft being edited, when there is one. */
	orderId?: number | null;
	/** Its code, to name it while it is edited. */
	orderCode?: string | null;
	calfIds: number[];
	/** Where to go back to when the dialog closes. */
	returnTo?: string;
}

const today = (): string => new Date().toISOString().slice(0, 10);

/** A draft reopened ("Seguir armando"): everything it declared, back in the start dialog. */
export const startFromDraft = (order: WeaningOrder): WeaningOrderStart => ({
	orderId: order.id,
	orderCode: order.code,
	...declarationOfDraft(order)
});

/** "Registrar destetadas": some pending calves of an open order, starting from what it planned. */
export const startFromOrder = (order: WeaningOrder, calfIds: number[], returnTo?: string): WeaningOrderStart => ({
	...declarationOfPending(order, calfIds, today()),
	returnTo
});

/**
 * The state of the weaning form, shared by "Nueva orden de destete" and "Registrar destete": which
 * calves, where they go (one batch for all or one per calf), whether their category changes, and —
 * only when registering — what the chute measured.
 */
export function useWeaningOrderForm(mode: WeaningFormMode) {
	const [header, setHeader] = useState<WeaningFormHeader>({
		weaningDate: today(),
		weaningType: '',
		employeeId: null,
		completedByEmployeeId: null,
		responsable: '',
		observations: ''
	});
	const [destinationMode, setDestinationMode] = useState<WeaningDestinationMode>('single');
	const [categoryMode, setCategoryMode] = useState<WeaningOrderCategoryMode>('KEEP');
	const [destinations, setDestinations] = useState<DestinationDraft[]>([newDestination()]);
	const [calfIds, setCalfIds] = useState<number[]>([]);
	const [calves, setCalves] = useState<Record<number, CalfDraft>>({});
	const [sourceOrder, setSourceOrder] = useState<SourceOrder | null>(null);
	const [returnTo, setReturnTo] = useState<string | undefined>(undefined);
	const [weighingIncident, setWeighingIncident] = useState<WeighingIncidentDeclaration | null>(null);

	const setHeaderField = useCallback(<K extends keyof WeaningFormHeader>(field: K, value: WeaningFormHeader[K]) => {
		setHeader((prev) => ({ ...prev, [field]: value }));
	}, []);

	const addCalves = useCallback((ids: number[]) => {
		setCalfIds((prev) => [...prev, ...ids.filter((id) => !prev.includes(id))]);
		setCalves((prev) => {
			const next = { ...prev };
			ids.forEach((id) => {
				next[id] ??= emptyCalf();
			});

			return next;
		});
	}, []);

	const removeCalf = useCallback((id: number) => setCalfIds((prev) => prev.filter((c) => c !== id)), []);

	const updateCalf = useCallback((id: number, patch: Partial<CalfDraft>) => {
		setCalves((prev) => ({ ...prev, [id]: { ...(prev[id] ?? emptyCalf()), ...patch } }));
	}, []);

	const updateDestination = useCallback((key: string, patch: Partial<DestinationDraft>) => {
		setDestinations((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));
	}, []);

	const addDestination = useCallback(() => setDestinations((prev) => [...prev, newDestination()]), []);

	const removeDestination = useCallback((key: string) => {
		setDestinations((prev) => (prev.length > 1 ? prev.filter((d) => d.key !== key) : prev));
		setCalves((prev) =>
			Object.fromEntries(
				Object.entries(prev).map(([id, calf]) => [
					id,
					calf.destinationKey === key ? { ...calf, destinationKey: null } : calf
				])
			)
		);
	}, []);

	/** The confirmation starts from what the start dialog declared. */
	const applyStart = useCallback((start: WeaningOrderStart) => {
		const keys = new Set((start.destinations ?? []).map((d) => d.key));

		if (start.destinationMode) setDestinationMode(start.destinationMode);

		// A batch per calf may declare none: every batch is written at the chute.
		if (start.destinations && (start.destinations.length > 0 || start.destinationMode === 'per_animal'))
			setDestinations(start.destinations);

		if (start.header) setHeader(start.header);

		if (start.categoryMode) setCategoryMode(start.categoryMode);

		setSourceOrder(start.sourceOrder ?? null);
		setReturnTo(start.returnTo);
		setWeighingIncident(start.weighingIncident ?? null);
		setCalfIds(start.calfIds);
		setCalves((prev) =>
			Object.fromEntries(
				start.calfIds.map((id) => {
					const calf = start.calves?.[id] ?? prev[id] ?? emptyCalf();

					// A calf keeps its batch only while that batch is still declared.
					return [
						id,
						calf.destinationKey && !keys.has(calf.destinationKey) ? { ...calf, destinationKey: null } : calf
					];
				})
			)
		);
	}, []);

	const activeDestinations = activeDestinationsOf({ destinationMode, destinations });

	const declaration: WeaningDeclaration = {
		calfIds,
		destinationMode,
		destinations: activeDestinations,
		header,
		categoryMode,
		calves,
		sourceOrder,
		weighingIncident
	};

	/** Everything declared so far, to go back to the start dialog and change it. */
	const toStart = (orderId: number | null, orderCode: string | null = null): WeaningOrderStart => ({
		orderId,
		orderCode,
		...declaration,
		returnTo
	});

	/** A draft being edited: everything it declared, back on the screen. */
	const hydrate = useCallback((order: WeaningOrder) => {
		const draft = declarationOfDraft(order);

		setHeader({ ...draft.header, completedByEmployeeId: order.completed_by?.id ?? null });
		setDestinationMode(draft.destinationMode);
		setCategoryMode(draft.categoryMode);
		setDestinations(
			draft.destinations.length > 0 || draft.destinationMode === 'per_animal'
				? draft.destinations
				: [newDestination()]
		);
		setCalfIds(draft.calfIds);
		setCalves(draft.calves);
	}, []);

	/** What stops the form from being sent, in plain words; empty when it can go. */
	const problems = useMemo(
		() => weaningProblems(declaration, mode, today()),
		[calfIds, calves, header, mode, destinations, destinationMode, categoryMode]
	);

	return {
		mode,
		weighingIncident,
		setWeighingIncident,
		sourceOrder,
		returnTo,
		declaration,
		header,
		setHeaderField,
		destinationMode,
		setDestinationMode,
		categoryMode,
		setCategoryMode,
		destinations,
		activeDestinations,
		addDestination,
		updateDestination,
		removeDestination,
		calfIds,
		calves,
		addCalves,
		removeCalf,
		updateCalf,
		hydrate,
		applyStart,
		toStart,
		problems
	};
}

export type WeaningOrderFormState = ReturnType<typeof useWeaningOrderForm>;
