import { useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { batchTypeAccepts } from '@/core/batch-types/domain/batchCategoryFit';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import {
	type HeiferDestination,
	type PassToGrowingResult,
	usePassHeifersToGrowing
} from '@/features/batches/hooks/usePassHeifersToGrowing';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';

export type PassTarget = 'EXISTING' | 'NEW';

type Errors = Record<string, string>;
type ServerError = { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };

interface PassToGrowingOptions {
	source: { id: number; name: string };
	paddockId: number;
	heifers: Caravan[];
	onDone: (result: PassToGrowingResult) => void;
}

/** State of «Pasar a Recría»: who goes, to which batch of the paddock, when and what for. */
export function usePassToGrowing({ source, paddockId, heifers, onDone }: PassToGrowingOptions) {
	const { enqueueSnackbar } = useSnackbar();
	const { batches } = useOwnActiveBatches();
	const { data: batchTypes = [] } = useBatchTypes();
	const { getCategoryByCode } = useAnimalCategories();
	const pass = usePassHeifersToGrowing(source.id);

	const [leftOut, setLeftOut] = useState<Set<number>>(new Set());
	const [target, setTarget] = useState<PassTarget | null>(null);
	const [targetBatchId, setTargetBatchId] = useState<number | null>(null);
	const [name, setName] = useState('');
	const [isConfined, setIsConfined] = useState<boolean | null>(null);
	const [date, setDate] = useState(todayIso);
	const [destination, setDestination] = useState<HeiferDestination | null>(null);
	const [errors, setErrors] = useState<Errors>({});

	const chosen = useMemo(() => heifers.filter((h) => !leftOut.has(h.id!)), [heifers, leftOut]);

	/** The Recría batches of this paddock whose type takes heifers with that destination. */
	const options: Batch[] = useMemo(() => {
		const heifer = getCategoryByCode('VAQUILLONA');
		const replacement = heifer?.subcategories?.find((s) => s.code === 'REPOSICION');
		const pairs = heifer
			? [{ categoryId: heifer.id, subcategoryId: destination === 'REPLACEMENT' ? (replacement?.id ?? null) : null, sex: 'H' as const }]
			: [];

		return batches.filter(
			(b) =>
				(b.activity_code ?? '').toUpperCase() === 'RECRIA' &&
				b.current_paddock?.id === paddockId &&
				batchTypeAccepts(batchTypes, b.batch_type_id, pairs)
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [batches, batchTypes, destination, paddockId]);

	const clearError = (field: string) =>
		setErrors((prev) => {
			const { [field]: _gone, ...rest } = prev;
			return rest;
		});

	const problems = (): Errors => {
		const found: Errors = {};

		if (chosen.length === 0) found.caravan_ids = 'Elegí qué vaquillonas pasan.';

		if (destination === null) found.heifer_destination = 'Elegí qué destino tienen ahora las vaquillonas.';

		if (target === null) found.target = 'Elegí a qué lote pasan.';

		if (target === 'EXISTING' && !options.some((b) => b.id === targetBatchId)) found.target_batch_id = 'Elegí el lote de Recría.';

		if (target === 'NEW' && name.trim() === '') found['new_batch.name'] = 'Poné el nombre del lote nuevo.';

		if (target === 'NEW' && isConfined === null) found['new_batch.is_confined'] = 'Elegí si está en corral o a campo.';

		if (!date) found.date = 'Indicá la fecha en que pasan.';

		return found;
	};

	const submit = () => {
		const found = problems();
		setErrors(found);

		if (Object.keys(found).length > 0) {
			enqueueSnackbar(Object.values(found)[0], { variant: 'warning' });
			return;
		}

		pass.mutate(
			{
				caravan_ids: chosen.map((h) => h.id!),
				date,
				target_batch_id: target === 'EXISTING' ? targetBatchId : null,
				new_batch: target === 'NEW' ? { name: name.trim(), is_confined: isConfined! } : null,
				heifer_destination: destination!
			},
			{
				onSuccess: (result) => {
					enqueueSnackbar(result.message, { variant: 'success' });
					onDone(result);
				},
				onError: (error) => {
					const data = (error as ServerError).response?.data;
					setErrors(Object.fromEntries(Object.entries(data?.errors ?? {}).map(([field, messages]) => [field, messages[0]])));
					enqueueSnackbar(data?.message ?? 'No se pudieron pasar las vaquillonas.', { variant: 'error' });
				}
			}
		);
	};

	return {
		chosen,
		leftOut,
		setLeftOut,
		target,
		setTarget,
		targetBatchId,
		setTargetBatchId,
		options,
		name,
		setName,
		isConfined,
		setIsConfined,
		date,
		setDate,
		destination,
		setDestination,
		errors,
		clearError,
		submit,
		busy: pass.isPending
	};
}

export type PassToGrowing = ReturnType<typeof usePassToGrowing>;
