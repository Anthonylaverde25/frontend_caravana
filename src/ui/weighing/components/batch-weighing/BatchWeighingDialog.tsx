import { forwardRef, ReactElement, Ref, useEffect, useMemo, useState } from 'react';
import { Box, Dialog, Slide, Stack } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { useCompany } from '@/contexts/CompanyContext';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { summarizeCageGroups } from '@/core/weighing/domain/services/cageGroups';
import { useBatchOverview } from '@/features/batches/hooks/useBatchOverview';
import { useRegisterBatchWeighing } from '@/features/weighing/hooks/useRegisterBatchWeighing';
import { useWeighingTypes } from '@/features/weighing/hooks/useWeighingTypes';
import { BatchWeighingContextCard } from './BatchWeighingContextCard';
import { BatchWeighingHeaderFields } from './BatchWeighingHeaderFields';
import { BatchWeighingEntryPanel } from './BatchWeighingEntryPanel';
import { useToggleSet } from './useToggleSet';
import { batchSexRows, batchSheetRows, dropRowsOf, sexSplitCategories } from './weighingSexRows';
import {
	BatchWeighingFormErrors,
	BatchWeighingFormState,
	hasErrors,
	initialBatchWeighingState,
	toBatchWeighingPayload,
	toGroupInput,
	validateBatchWeighing
} from './batchWeighingFormModel';

interface BatchWeighingDialogProps {
	open: boolean;
	onClose: () => void;
	batch: Batch | null;
}

const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: ReactElement }, ref: Ref<unknown>) {
	return (
		<Slide
			direction="up"
			ref={ref}
			{...props}
		/>
	);
});

/**
 * Weighs a batch, from the average of each category or from its cages. What is measured is the
 * batch; each animal receives the average of its category as a consequence, which is why this lives
 * on the batch and not on a caravan.
 */
export function BatchWeighingDialog({ open, onClose, batch }: BatchWeighingDialogProps) {
	const { activeEmployeeId } = useCompany();
	const { data: allTypes = [] } = useWeighingTypes();
	const types = useMemo(() => allTypes.filter((t) => t.allows_group), [allTypes]);
	const defaultType = types.find((t) => t.code === 'BATCH_AVERAGE') ?? types[0];

	// Who is in possession now: the rows of the sheet and the set the averages are assigned to.
	const { data: overview, isLoading, isError } = useBatchOverview(open ? batch?.id : undefined);
	const composition = useMemo(() => overview?.category_composition ?? [], [overview]);
	const batchHeads = overview ? composition.reduce((sum, c) => sum + c.count, 0) : null;
	// Ternero comes one row per sex unless the operator says males and females went together.
	const sexes = useToggleSet();
	const categories = useMemo(() => batchSheetRows(composition, sexes.keys), [composition, sexes.keys]);
	const sexSplit = useMemo(() => sexSplitCategories(batchSexRows(composition)), [composition]);

	const register = useRegisterBatchWeighing();
	const [form, setForm] = useState<BatchWeighingFormState>(() =>
		initialBatchWeighingState(undefined, activeEmployeeId)
	);
	const [errors, setErrors] = useState<BatchWeighingFormErrors>({});
	const [serverError, setServerError] = useState<string | null>(null);

	useEffect(() => {
		if (open) {
			setForm(initialBatchWeighingState(defaultType, activeEmployeeId));
			setErrors({});
			setServerError(null);
			sexes.clear();
		}
	}, [open, batch?.id, defaultType?.code, activeEmployeeId]);

	const entry = types.find((t) => t.code === form.type)?.batch_entry ?? 'BY_CATEGORY';

	const summary = useMemo(
		() =>
			summarizeCageGroups(
				form.groups.map((row) => toGroupInput(row, categories)),
				batchHeads ?? 0
			),
		[form.groups, categories, batchHeads]
	);

	if (!batch) return null;

	const change = (patch: Partial<BatchWeighingFormState>) => {
		setForm((prev) => ({ ...prev, ...patch }));
		setServerError(null);

		// What was marked belongs to the sheet of the previous type.
		if (patch.type && patch.type !== form.type) setErrors({});
	};

	// Turning the tare off drops what was typed: an undeclared tare is zero, never a hidden value.
	const toggleTare = (withTare: boolean) =>
		change({ withTare, groups: withTare ? form.groups : form.groups.map((g) => ({ ...g, tare: '0' })) });

	const toggleSexes = (key: string, together: boolean) => {
		sexes.toggle(key, together);
		// What was typed for its rows belongs to rows that no longer exist.
		change(dropRowsOf(form, key));
		setErrors({});
	};

	const submit = async () => {
		const found = validateBatchWeighing(form, entry, categories);
		setErrors(found);

		if (hasErrors(found)) return;

		try {
			await register.mutateAsync(toBatchWeighingPayload(batch.id, form, entry, categories));
			onClose();
		} catch (error: unknown) {
			const data = (error as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } })
				?.response?.data;
			const firstFieldError = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
			setServerError(firstFieldError ?? data?.message ?? 'No se pudo registrar el pesaje.');
		}
	};

	return (
		<Dialog
			fullScreen
			open={open}
			onClose={register.isPending ? undefined : onClose}
			TransitionComponent={SlideUp}
			PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}
		>
			<FullScreenEntryBar
				title={`Pesar lote · ${batch.name}`}
				subtitle={
					entry === 'BY_CATEGORY'
						? 'El nuevo promedio de cada categoría, sin caravana por caravana.'
						: 'Las jaulas o el camión pesados: cada categoría recibe su propio promedio.'
				}
				primaryLabel={register.isPending ? 'Registrando...' : 'Registrar pesaje'}
				primaryIcon="heroicons-outline:check"
				busy={register.isPending}
				onClose={onClose}
				onPrimary={submit}
			/>

			<Box
				sx={{
					flex: 1,
					minHeight: 0,
					overflow: 'auto',
					p: { xs: 2, md: 3 },
					display: 'grid',
					gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '340px minmax(0, 1fr)' },
					gap: 2.5,
					alignItems: 'start'
				}}
			>
				<Stack spacing={2.5}>
					<BatchWeighingContextCard
						batch={batch}
						categories={composition}
						entry={entry}
					/>
					<BatchWeighingHeaderFields
						form={form}
						errors={errors}
						types={types}
						onChange={change}
					/>
				</Stack>

				<BatchWeighingEntryPanel
					entry={entry}
					form={form}
					categories={categories}
					errors={errors}
					summary={summary}
					loading={isLoading}
					loadFailed={isError}
					serverError={serverError}
					sexSplit={sexSplit}
					sexesTogether={sexes.keys}
					onToggleSexes={toggleSexes}
					onToggleTare={toggleTare}
					onChange={change}
					onAverageTyped={() => setErrors(({ averages: _answered, ...rest }) => rest)}
				/>
			</Box>
		</Dialog>
	);
}
