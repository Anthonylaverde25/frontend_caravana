import { forwardRef, ReactElement, Ref, useEffect, useMemo, useState } from 'react';
import { Box, Dialog, Slide, Stack } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { summarizeCageGroups } from '@/core/weighing/domain/services/cageGroups';
import { usePaddockWeighingComposition } from '@/features/weighing/hooks/usePaddockWeighingComposition';
import { useRegisterPaddockWeighing } from '@/features/weighing/hooks/useRegisterPaddockWeighing';
import { useWeighingTypes } from '@/features/weighing/hooks/useWeighingTypes';
import { BatchWeighingHeaderFields } from '../batch-weighing/BatchWeighingHeaderFields';
import {
	BatchWeighingFormErrors,
	BatchWeighingFormState,
	hasErrors,
	initialBatchWeighingState,
	toGroupInput,
	validateBatchWeighing
} from '../batch-weighing/batchWeighingFormModel';
import { PaddockWeighingContextCard } from './PaddockWeighingContextCard';
import { PaddockWeighingEntryPanel } from './PaddockWeighingEntryPanel';
import { useToggleSet } from '../batch-weighing/useToggleSet';
import { sexSplitCategories } from '../batch-weighing/weighingSexRows';
import {
	dropCategory,
	dropSexRows,
	mergeSexes,
	sharedCategories,
	toPaddockWeighingPayload,
	toSheetRows
} from './paddockWeighingFormModel';

interface PaddockWeighingDialogProps {
	paddock: PaddockOccupancy | null;
	onClose: () => void;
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
 * «Pesar potrero»: every batch of a paddock goes through the chute in one pass, so the pass is
 * written down once. Each row is a category of a batch and the weight stays with each batch; the
 * paddock keeps none, since the batches on it change with every rotation.
 */
export function PaddockWeighingDialog({ paddock, onClose }: PaddockWeighingDialogProps) {
	const open = paddock !== null;
	const { activeEmployeeId } = useCompany();
	const { data: allTypes = [] } = useWeighingTypes();
	const types = useMemo(() => allTypes.filter((t) => t.allows_group), [allTypes]);
	const defaultType = types.find((t) => t.code === 'BATCH_AVERAGE') ?? types[0];

	const { data: composition = [], isLoading, isError } = usePaddockWeighingComposition(paddock?.id);
	// Ternero comes one row per sex unless its males and females went together; then a category
	// (or one sex of it) of several batches may have gone through as one group.
	const sexes = useToggleSet();
	const batches = useToggleSet();
	const sexSplit = useMemo(
		() =>
			sexSplitCategories(
				composition.map((r) => ({ category_id: r.category_id, name: r.category_name, sex: r.sex }))
			),
		[composition]
	);
	const merged = useMemo(() => mergeSexes(composition, sexes.keys), [composition, sexes.keys]);
	const shared = useMemo(() => sharedCategories(merged), [merged]);
	const rows = useMemo(() => toSheetRows(merged, batches.keys), [merged, batches.keys]);
	const totalHeads = rows.reduce((sum, r) => sum + r.count, 0);

	const register = useRegisterPaddockWeighing(paddock?.id ?? null);
	const [form, setForm] = useState<BatchWeighingFormState>(() =>
		initialBatchWeighingState(undefined, activeEmployeeId)
	);
	const [errors, setErrors] = useState<BatchWeighingFormErrors>({});
	const [serverError, setServerError] = useState<string | null>(null);

	useEffect(() => {
		if (open) {
			setForm(initialBatchWeighingState(defaultType, activeEmployeeId));
			sexes.clear();
			batches.clear();
			setErrors({});
			setServerError(null);
		}
	}, [open, paddock?.id, defaultType?.code, activeEmployeeId]);

	const entry = types.find((t) => t.code === form.type)?.batch_entry ?? 'BY_CATEGORY';
	const summary = useMemo(
		() =>
			summarizeCageGroups(
				form.groups.map((row) => toGroupInput(row, rows)),
				totalHeads
			),
		[form.groups, rows, totalHeads]
	);

	if (!paddock) return null;

	const change = (patch: Partial<BatchWeighingFormState>) => {
		setForm((prev) => ({ ...prev, ...patch }));
		setServerError(null);

		if (patch.type && patch.type !== form.type) setErrors({});
	};

	const toggleTogether = (category: string, on: boolean) => {
		batches.toggle(category, on);
		change(dropCategory(form, category));
		setErrors({});
	};

	// Splitting or merging by sex changes every row of the category, together with other batches too.
	const toggleSexes = (categoryId: string, on: boolean) => {
		sexes.toggle(categoryId, on);
		batches.clear((key) => key.startsWith(`${categoryId}:`));
		change(dropSexRows(form, categoryId));
		setErrors({});
	};

	const toggleTare = (withTare: boolean) =>
		change({ withTare, groups: withTare ? form.groups : form.groups.map((g) => ({ ...g, tare: '0' })) });

	const submit = async () => {
		const found = validateBatchWeighing(form, entry, rows);
		setErrors(found);

		if (hasErrors(found)) return;

		try {
			await register.mutateAsync(toPaddockWeighingPayload(form, entry, rows));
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
				title={`Pesar potrero · ${paddock.name}`}
				subtitle="Todos los lotes del potrero en una pasada por la manga: cada lote recibe sus propios promedios."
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
					<PaddockWeighingContextCard
						paddock={paddock}
						rows={composition}
						entry={entry}
					/>
					<BatchWeighingHeaderFields
						form={form}
						errors={errors}
						types={types}
						onChange={change}
					/>
				</Stack>

				<PaddockWeighingEntryPanel
					entry={entry}
					form={form}
					rows={rows}
					errors={errors}
					summary={summary}
					loading={isLoading}
					loadFailed={isError}
					serverError={serverError}
					shared={shared}
					together={batches.keys}
					onToggleTogether={toggleTogether}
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

export default PaddockWeighingDialog;
