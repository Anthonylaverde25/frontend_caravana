import { useEffect, useMemo, useState } from 'react';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import type { DehorningMethod } from '@/core/caravans/domain/entities/Dehorning';
import { useDehorningCandidates, useRegisterDehorning } from '@/features/caravans/hooks/useDehorning';
import {
	buildDehorningPayload,
	buildDehorningRowsFromCandidates,
	buildDehorningRowsFromSelectedCaravans,
	dehorningRefusal,
	indexDehorningCandidates,
	today,
	toggleDehorningSelection
} from '@/core/caravans/domain/rules/dehorning';

interface UseDehorningDialogStateParams {
	open: boolean;
	batch: { id: number; name: string } | null;
	selectedCaravans?: CaravanSummary[];
	onDone?: () => void;
	onClose: () => void;
}

/** Coordinates candidate loading, troop selection, and 422 error mapping for DehorningDialog. */
export function useDehorningDialogState({
	open,
	batch,
	selectedCaravans,
	onDone,
	onClose
}: UseDehorningDialogStateParams) {
	const hasSelection = Boolean(selectedCaravans && selectedCaravans.length > 0);
	const batchId = batch?.id ?? selectedCaravans?.[0]?.batch_id ?? null;

	const { data: candidatesData, isLoading } = useDehorningCandidates(open ? batchId : null);
	const registerDehorning = useRegisterDehorning();

	const [dehornedOn, setDehornedOn] = useState(today());
	const [method, setMethod] = useState<DehorningMethod | ''>('');
	const [notes, setNotes] = useState('');
	const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
	const [touchedSelection, setTouchedSelection] = useState(false);
	const [generalErrors, setGeneralErrors] = useState<string[]>([]);
	const [rowErrors, setRowErrors] = useState<Record<number, string[]>>({});

	const candidatesById = useMemo(() => indexDehorningCandidates(candidatesData?.candidates ?? []), [candidatesData]);

	const rows = useMemo(
		() =>
			hasSelection
				? buildDehorningRowsFromSelectedCaravans(selectedCaravans!, candidatesById)
				: buildDehorningRowsFromCandidates(candidatesData?.candidates ?? []),
		[hasSelection, selectedCaravans, candidatesById, candidatesData]
	);

	useEffect(() => {
		if (!open) return;

		setDehornedOn(today());
		setMethod('');
		setNotes('');
		setGeneralErrors([]);
		setRowErrors({});
		setTouchedSelection(false);
	}, [open]);

	useEffect(() => {
		if (!open || touchedSelection) return;

		if (!hasSelection && isLoading) return;

		setSelectedIds(new Set(rows.filter((r) => !r.disabledReason && r.preselected).map((r) => r.caravanId)));
	}, [open, touchedSelection, hasSelection, isLoading, rows]);

	const selectedRows = useMemo(
		() => rows.filter((r) => !r.disabledReason && selectedIds.has(r.caravanId)),
		[rows, selectedIds]
	);

	const handleToggle = (caravanId: number) => {
		setTouchedSelection(true);
		setSelectedIds((prev) => toggleDehorningSelection(prev, caravanId));
	};

	const handleToggleAll = (checked: boolean) => {
		setTouchedSelection(true);
		setSelectedIds(checked ? new Set(rows.filter((r) => !r.disabledReason).map((r) => r.caravanId)) : new Set());
	};

	const handleSubmit = () => {
		if (!dehornedOn || selectedRows.length === 0) return;

		setGeneralErrors([]);
		setRowErrors({});
		registerDehorning.mutate(buildDehorningPayload(dehornedOn, method, notes, selectedRows), {
			onSuccess: () => {
				onDone?.();
				onClose();
			},
			onError: (refusal) => {
				const refused = dehorningRefusal(refusal, selectedRows);
				setGeneralErrors(refused.general);
				setRowErrors(refused.byAnimal);
			}
		});
	};

	const showLoading = isLoading && !hasSelection;
	const subtitle = batch ? `Lote ${batch.name}` : `${selectedCaravans?.length ?? 0} animales seleccionados`;

	return {
		dehornedOn,
		setDehornedOn,
		method,
		setMethod,
		notes,
		setNotes,
		rows,
		selectedIds,
		selectedRows,
		generalErrors,
		rowErrors,
		showLoading,
		subtitle,
		isSubmitting: registerDehorning.isPending,
		handleToggle,
		handleToggleAll,
		handleSubmit
	};
}
