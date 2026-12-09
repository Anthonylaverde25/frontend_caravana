import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useBirthHistory } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningDestinationMode, WeaningOrderCategoryMode } from '@/features/weaning-orders/types';
import type { WeighingIncidentDeclaration } from '@/features/milestone-weighings/types';
import {
	type DestinationDraft,
	destinationSignature,
	newDestination,
	type WeaningFormHeader,
	type WeaningFormMode,
	type WeaningOrderStart
} from '../../hooks/useWeaningOrderForm';
import type { WeaningBatchOption } from './WeaningBatchSelectField';
import { STAY_IN_PLACE_ID, STAY_IN_PLACE_LABEL, weaningDestinationOptions } from './weaningDestinationOptions';
import { type DestinationChoice, refOfBatch, refOfDraft, useCalfDestinations } from './useCalfDestinations';
import { useCalfMeasures } from './useCalfMeasures';
import { useCalfCategories } from './useCalfCategories';
import { useCalfRowProblems } from './useCalfRowProblems';
import { useCalfDestinationFit } from './useCalfDestinationFit';
import { useWeaningDestinationRules } from './useWeaningDestinationRules';

export const todayIso = (): string => new Date().toISOString().slice(0, 10);

const emptyHeader = (): WeaningFormHeader => ({
	weaningDate: todayIso(),
	weaningType: '',
	employeeId: null,
	completedByEmployeeId: null,
	responsable: '',
	observations: ''
});

/**
 * State and validation orchestrator for `WeaningOrderStartDialog` (new order, edit draft,
 * standalone registration, or partial execution via "Registrar destetadas").
 */
export function useWeaningStartForm(open: boolean, mode: WeaningFormMode, initial?: WeaningOrderStart | null) {
	const navigate = useNavigate();
	const location = useLocation();
	const { enqueueSnackbar } = useSnackbar();
	const { activeEmployeeId } = useCompany();

	const { data: allBirths = [], isLoading } = useBirthHistory();
	const source = initial?.sourceOrder ?? null;
	const births = useMemo(
		() => (source ? allBirths.filter((r) => r.open_order_code === source.code) : allBirths),
		[allBirths, source]
	);
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches(undefined, undefined, 'own');

	const [calfIds, setCalfIds] = useState<number[]>([]);
	const [destinationMode, setDestinationMode] = useState<WeaningDestinationMode>('single');
	const [batchIds, setBatchIds] = useState<number[]>([]);
	const [pendingNew, setPendingNew] = useState<DestinationDraft[]>([]);
	const [header, setHeader] = useState<WeaningFormHeader>(emptyHeader);
	const [categoryMode, setCategoryMode] = useState<WeaningOrderCategoryMode>('KEEP');
	const [lotsAtChute, setLotsAtChute] = useState(false);
	const [confirming, setConfirming] = useState<WeaningOrderStart | null>(null);
	const [weighingIncident, setWeighingIncident] = useState<WeighingIncidentDeclaration | null>(null);

	const weaningBatches = useMemo<WeaningBatchOption[]>(() => weaningDestinationOptions(batches), [batches]);
	const choices = useMemo<DestinationChoice[]>(() => {
		const nameOf = new Map(weaningBatches.map((b) => [b.id, b.name]));

		return [
			...batchIds.map((id) => ({
				ref: refOfBatch(id),
				label: id === STAY_IN_PLACE_ID ? STAY_IN_PLACE_LABEL : (nameOf.get(id) ?? `Lote ${id}`)
			})),
			...pendingNew.map((d) => ({ ref: refOfDraft(d), label: d.name }))
		];
	}, [batchIds, pendingNew, weaningBatches]);

	const calfDestinations = useCalfDestinations(choices);
	const calfMeasures = useCalfMeasures();
	const destinationFit = useCalfDestinationFit({
		batches,
		single: destinationMode === 'single',
		singleBatchId: batchIds[0] ?? null,
		refOf: calfDestinations.refOf
	});
	const calfCategories = useCalfCategories(destinationFit.fits);
	const recordsById = useMemo(() => new Map(allBirths.map((b) => [b.calf_id, b])), [allBirths]);
	const pickedCalves = useMemo(
		() => calfIds.map((id) => recordsById.get(id)).filter((b) => b !== undefined),
		[calfIds, recordsById]
	);
	const { fitOf, refusalOf, assignCalves } = useWeaningDestinationRules({
		fitsIn: destinationFit.fitsIn,
		weaningOptionsOf: calfCategories.weaningOptionsOf,
		pickedCalves,
		recordsById,
		choices,
		assign: calfDestinations.assign
	});
	const rowProblems = useCalfRowProblems(
		(calf) =>
			`${calfCategories.keyOf(calf)}|${calfDestinations.refOf(calf.calf_id) ?? ''}|${calfMeasures.valueOf(calf.calf_id).weight}|${calfMeasures.valueOf(calf.calf_id).notWeighed}|${destinationMode}|${batchIds.join(',')}`
	);

	useEffect(() => {
		if (!open) return;

		const destinations = initial?.destinations ?? [];
		const baseHeader = initial?.header ?? emptyHeader();
		const defaultCompletedBy =
			mode === 'register'
				? (baseHeader.completedByEmployeeId ?? activeEmployeeId ?? initial?.sourceOrder?.assigneeId ?? baseHeader.employeeId ?? null)
				: null;

		setCalfIds(initial?.calfIds ?? []);
		setDestinationMode(initial?.destinationMode ?? 'single');
		setBatchIds([
			...(destinations.some((d) => d.kind === 'stay') ? [STAY_IN_PLACE_ID] : []),
			...destinations.filter((d) => d.kind === 'existing' && d.batchId != null).map((d) => d.batchId as number)
		]);
		setPendingNew(destinations.filter((d) => d.kind === 'new'));
		setHeader({ ...baseHeader, completedByEmployeeId: defaultCompletedBy });
		setCategoryMode(initial?.categoryMode ?? 'KEEP');
		setWeighingIncident(initial?.weighingIncident ?? null);
		setLotsAtChute(mode === 'order' && initial?.destinationMode === 'per_animal' && destinations.length === 0);
		calfDestinations.reset(initial);
		calfMeasures.reset(initial);
		calfCategories.reset(initial);
		rowProblems.clear();
	}, [open, activeEmployeeId]);

	const setField = <K extends keyof WeaningFormHeader>(field: K, value: WeaningFormHeader[K]) =>
		setHeader((prev) => ({ ...prev, [field]: value }));

	const single = destinationMode === 'single';
	const atChute = !single && lotsAtChute && mode === 'order';
	const singleIsPending = single && batchIds.length === 0 && pendingNew.length > 0;
	const perCalf = !single && !atChute && choices.length > 0;
	const emptyLabel = mode === 'register' ? 'Elegí el lote' : 'Se decide en la manga';

	const problems: string[] = [];
	if (calfIds.length === 0) problems.push('Elegí al menos una cría.');
	if (single && batchIds.length === 0 && !singleIsPending)
		problems.push('Elegí adónde van las crías: un lote o «Quedan en su lote».');
	if (!single && !atChute && batchIds.length + pendingNew.length === 0)
		problems.push('Elegí los lotes entre los que se reparten las crías.');

	const someWithoutBatch = calfIds.some((id) => calfDestinations.refOf(id) === null);
	if (perCalf && mode === 'register' && someWithoutBatch) problems.push('Elegí el lote destino de cada cría marcada.');

	const unused =
		perCalf && mode === 'register' && calfIds.length > 0 && !someWithoutBatch
			? calfDestinations.unusedChoices(calfIds)
			: [];
	if (unused.length > 0) {
		const names = unused.map((c) => `«${c.label}»`).join(', ');
		problems.push(
			unused.length === 1
				? `${names} no recibe ninguna cría: quitalo de los destinos o asignale crías.`
				: `${names} no reciben ninguna cría: quitalos de los destinos o asignales crías.`
		);
	}
	if (mode === 'register' && calfMeasures.invalidIds(calfIds).length > 0)
		problems.push('Revisá los pesos: el que se escribe tiene que ser un número mayor a cero.');
	if (!header.weaningDate) problems.push('Indicá la fecha del destete.');
	if (mode === 'register' && header.weaningDate > todayIso())
		problems.push('La fecha de un destete registrado no puede ser futura.');

	const destinations = (): DestinationDraft[] => {
		const previous = initial?.destinations ?? [];
		const existing = batchIds.map((batchId) =>
			batchId === STAY_IN_PLACE_ID
				? (previous.find((d) => d.kind === 'stay') ?? {
						...newDestination(),
						kind: 'stay' as const,
						name: STAY_IN_PLACE_LABEL
					})
				: (previous.find((d) => d.kind === 'existing' && d.batchId === batchId) ?? {
						...newDestination(),
						kind: 'existing' as const,
						batchId
					})
		);

		if (single) return existing.length > 0 ? existing.slice(0, 1) : pendingNew.slice(0, 1);
		if (atChute) return [];

		return [...existing, ...pendingNew];
	};

	const deviations: string[] = [];
	if (source && destinationSignature(destinationMode, destinations()) !== source.plannedDestinations)
		deviations.push('el destino');
	if (source && source.plannedType !== '' && header.weaningType !== '' && header.weaningType !== source.plannedType)
		deviations.push('el tipo de destete');

	const proceed = () => {
		if (problems.length > 0) {
			enqueueSnackbar(problems[0], { variant: 'warning' });
			return;
		}

		const declared = destinations();
		const baseCalves = perCalf ? calfDestinations.toCalves(calfIds, declared, initial?.calves) : initial?.calves;
		const calves =
			mode === 'register'
				? calfCategories.apply(calfIds, calfMeasures.apply(calfIds, baseCalves ?? {}), recordsById)
				: baseCalves;
		const effectiveCategoryMode: WeaningOrderCategoryMode =
			mode === 'register'
				? Object.values(calves ?? {}).some((c) => c.category)
					? 'DECLARED'
					: 'KEEP'
				: categoryMode;
		const start: WeaningOrderStart = {
			orderId: initial?.orderId ?? null,
			orderCode: initial?.orderCode ?? null,
			calfIds,
			destinationMode,
			destinations: declared,
			header,
			categoryMode: effectiveCategoryMode,
			calves,
			sourceOrder: initial?.sourceOrder ?? null,
			returnTo: initial?.returnTo,
			weighingIncident: mode === 'register' ? weighingIncident : null
		};

		if (mode === 'register' || categoryMode !== 'DECLARED') {
			setConfirming(start);
			return;
		}

		const confirm = `${location.pathname}/confirm${start.orderId ? `?orderId=${start.orderId}` : ''}`;
		navigate(location.pathname, { replace: true, state: start });
		navigate(confirm, { state: start });
	};

	return {
		source,
		births,
		isLoading,
		isLoadingBatches,
		weaningBatches,
		calfIds,
		setCalfIds,
		destinationMode,
		setDestinationMode,
		batchIds,
		setBatchIds,
		pendingNew,
		removePendingNew: (key: string) => setPendingNew((prev) => prev.filter((p) => p.key !== key)),
		header,
		setField,
		categoryMode,
		setCategoryMode,
		lotsAtChute,
		setLotsAtChute,
		confirming,
		setConfirming,
		weighingIncident,
		setWeighingIncident,
		choices,
		perCalf,
		emptyLabel,
		pickedCalves,
		calfDestinations,
		calfMeasures,
		calfCategories,
		rowProblems,
		fitOf,
		refusalOf,
		assignCalves,
		problems,
		deviations,
		proceed
	};
}
