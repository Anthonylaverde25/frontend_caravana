import { useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import type { HeiferDestination, PassToGrowingResult } from '@/core/batches/domain/entities/PassToGrowing';
import {
	buildPassToGrowing,
	growingBatchesFor,
	passToGrowingProblems,
	type PassTarget
} from '@/core/batches/domain/rules/passToGrowing';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import { usePassHeifersToGrowing } from '@/features/batches/hooks/usePassHeifersToGrowing';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';

type Errors = Record<string, string>;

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

	const options = useMemo(
		() =>
			growingBatchesFor(destination, {
				batches,
				batchTypes,
				paddockId,
				heifer: getCategoryByCode('VAQUILLONA')
			}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[batches, batchTypes, destination, paddockId]
	);

	const clearError = (field: string) =>
		setErrors((prev) => {
			const { [field]: _gone, ...rest } = prev;
			return rest;
		});

	const submit = () => {
		const form = {
			heiferIds: chosen.map((h) => h.id!),
			destination,
			target,
			targetBatchId,
			name,
			isConfined,
			date
		};
		const found = passToGrowingProblems(form, options);
		setErrors(found);

		if (Object.keys(found).length > 0) {
			enqueueSnackbar(Object.values(found)[0], { variant: 'warning' });
			return;
		}

		pass.mutate(buildPassToGrowing(form), {
			onSuccess: (result) => {
				enqueueSnackbar(result.message, { variant: 'success' });
				onDone(result);
			},
			onError: (refusal) => {
				setErrors(refusal.byField);
				enqueueSnackbar(refusal.message, { variant: 'error' });
			}
		});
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
