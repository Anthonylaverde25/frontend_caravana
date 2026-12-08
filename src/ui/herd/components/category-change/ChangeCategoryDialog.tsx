import { useMemo, useState } from 'react';
import type { AxiosError } from 'axios';
import {
	Alert,
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	Stack,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ManualCategoryChangeCause } from '@/core/caravans/domain/entities/CategoryChangeRequest';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import {
	useCaravanCategoryOptions,
	useChangeCaravanCategory
} from '@/features/caravans/hooks/useChangeCaravanCategory';
import { ChangeCategoryFields } from './ChangeCategoryFields';
import { ChangeCategoryAnimalsGrid } from './ChangeCategoryAnimalsGrid';
import { ChangeCategoryBatchField } from './ChangeCategoryBatchField';
import { useCategoryChangeBatch } from './useCategoryChangeBatch';
import {
	buildPayload,
	mapErrors,
	optionsForMany,
	optionsForOne,
	pairLabel,
	today,
	type CategoryChangeAnimal
} from './changeCategory';

interface ChangeCategoryDialogProps {
	open: boolean;
	onClose: () => void;
	animals: CategoryChangeAnimal[];
	onDone?: () => void;
}

/**
 * Changes the category of one animal (from its record) or several (from the batch selection). One
 * animal: only the categories the backend allows it. Several: the catalog of their sex, and the
 * backend marks on confirm the animals that cannot take it.
 */
export function ChangeCategoryDialog({ open, onClose, animals: selected, onDone }: ChangeCategoryDialogProps) {
	// The mode is fixed by what was opened; a refused animal can be taken out of a selection here.
	const single = selected.length === 1 ? selected[0] : null;
	const [animals, setAnimals] = useState(selected);
	const { data: singleOptions, isLoading: loadingSingle } = useCaravanCategoryOptions(
		open && single ? single.id : null
	);
	const { categories, isLoading: loadingCatalog } = useAnimalCategories();
	const changeCategory = useChangeCaravanCategory();

	const [targetKey, setTargetKey] = useState('');
	const [cause, setCause] = useState<ManualCategoryChangeCause>('MANAGEMENT_DECISION');
	const [occurredOn, setOccurredOn] = useState(today());
	const [notes, setNotes] = useState('');
	const [targetError, setTargetError] = useState<string | null>(null);
	const [errors, setErrors] = useState<Record<number, string[]>>({});
	const [generalError, setGeneralError] = useState<string | null>(null);

	const options = useMemo(
		() => (single ? (singleOptions ? optionsForOne(singleOptions) : []) : optionsForMany(categories, animals)),
		[single, singleOptions, categories, animals]
	);
	const target = options.find((o) => o.key === targetKey) ?? null;
	const batchField = useCategoryChangeBatch(animals, target);
	const blockedReason = single ? (singleOptions?.blocked_reason ?? null) : null;
	const loading = single ? loadingSingle : loadingCatalog;

	const handleTargetChange = (key: string) => {
		setTargetKey(key);
		setTargetError(null);
		setErrors({});
		setGeneralError(null);

		if (options.find((o) => o.key === key)?.requiresCorrection) {
			setCause('CORRECTION');
		}
	};

	const handleRemove = (caravanId: number) => {
		setAnimals((prev) => prev.filter((a) => a.id !== caravanId));
		setErrors((prev) => {
			const { [caravanId]: _removed, ...rest } = prev;

			return rest;
		});
		setGeneralError(null);
	};

	const handleSubmit = () => {
		setGeneralError(null);

		if (!target) {
			setTargetError('Elegí la nueva categoría.');
			return;
		}

		if (!occurredOn) {
			setGeneralError('La fecha es obligatoria.');
			return;
		}

		const targetBatchId = batchField.resolve();

		if (targetBatchId === false) return;

		const payload = buildPayload(animals, target, cause, occurredOn, notes, targetBatchId);
		changeCategory.mutate(payload, {
			onSuccess: () => {
				onDone?.();
				onClose();
			},
			onError: (error) => {
				const body = (error as AxiosError<{ message?: string; errors?: Record<string, string[]> }>).response
					?.data;
				const mapped = mapErrors(body?.errors, payload);
				setErrors(mapped.byCaravan);
				const refused = Object.keys(mapped.byCaravan).length;
				setGeneralError(
					mapped.general.length > 0
						? mapped.general.join(' ')
						: refused > 0 && animals.length > 1
							? `${refused} ${refused === 1 ? 'animal no puede' : 'animales no pueden'} pasar a ${target.label}. Quitalos de la selección o elegí otra categoría.`
							: (body?.message ?? 'No se pudo cambiar la categoría.')
				);
			}
		});
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth={single ? 'sm' : 'md'}
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography
					variant="h6"
					sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
				>
					{single ? `Cambiar categoría · ${single.label}` : `Cambiar categoría · ${animals.length} animales`}
				</Typography>
				<IconButton
					onClick={onClose}
					size="small"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ p: 3 }}>
				{loading ? (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
						<CircularProgress size={28} />
					</Box>
				) : blockedReason ? (
					<Alert
						severity="info"
						sx={{ borderRadius: '6px' }}
					>
						{`No se puede cambiar la categoría: ${blockedReason}.`}
					</Alert>
				) : (
					<Stack spacing={2.5}>
						{single && (
							<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
								Categoría actual:{' '}
								<Box
									component="strong"
									sx={{ color: 'text.primary' }}
								>
									{pairLabel(single.categoryName, single.subcategoryName)}
								</Box>
							</Typography>
						)}
						<ChangeCategoryFields
							options={options}
							targetKey={targetKey}
							cause={cause}
							occurredOn={occurredOn}
							notes={notes}
							targetError={targetError}
							onTargetChange={handleTargetChange}
							onCauseChange={setCause}
							onOccurredOnChange={setOccurredOn}
							onNotesChange={setNotes}
						/>
						{target && (
							<ChangeCategoryBatchField
								state={batchField}
								targetLabel={target.label}
							/>
						)}
						{generalError && (
							<Alert
								severity="error"
								sx={{ borderRadius: '6px' }}
							>
								{generalError}
							</Alert>
						)}
						{!single && (
							<ChangeCategoryAnimalsGrid
								animals={animals}
								targetLabel={target?.label ?? null}
								errors={errors}
								onRemove={animals.length > 1 ? handleRemove : undefined}
							/>
						)}
					</Stack>
				)}
			</DialogContent>

			<DialogActions
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Button
					onClick={onClose}
					variant="text"
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				{!blockedReason && (
					<Button
						onClick={handleSubmit}
						disabled={changeCategory.isPending}
						variant="contained"
						sx={{
							bgcolor: 'primary.main',
							color: 'primary.contrastText',
							px: 3.5,
							fontWeight: 700,
							borderRadius: '6px',
							textTransform: 'none',
							boxShadow: 'none',
							'&:hover': { bgcolor: 'primary.dark' }
						}}
					>
						{changeCategory.isPending ? 'Guardando...' : 'Cambiar categoría'}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
}

export default ChangeCategoryDialog;
