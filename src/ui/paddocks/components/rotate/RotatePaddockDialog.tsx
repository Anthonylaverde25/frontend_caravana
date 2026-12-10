import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { paddockPreviews, useRotatePaddock } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import PaddockSelect from '../shared/PaddockSelect';
import BullsGoWithBatchField from '../move/BullsGoWithBatchField';
import MovePreviewSummary from '../move/MovePreviewSummary';
import RotateBatchChecklist from './RotateBatchChecklist';

interface RotatePaddockDialogProps {
	paddock: PaddockOccupancy | null;
	onClose: () => void;
}

const TEXT_BUTTON = { fontWeight: 600, color: 'primary.main', textTransform: 'none' } as const;

/** "Rotar potrero completo" (P21): destination, date and the batches that go, all marked. */
export default function RotatePaddockDialog({ paddock, onClose }: RotatePaddockDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useRotatePaddock();
	const [target, setTarget] = useState('');
	const [date, setDate] = useState(todayIso());
	const [selected, setSelected] = useState<number[]>([]);
	const [preview, setPreview] = useState<PaddockMove[] | null>(null);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [checking, setChecking] = useState(false);
	// P22: null until the user changes the default answer for the bulls of a served batch.
	const [bullsGo, setBullsGo] = useState<boolean | null>(null);

	useEffect(() => {
		if (!paddock) return;

		setTarget('');
		setDate(todayIso());
		setSelected(paddock.batches.map((b) => b.id));
		setPreview(null);
		setErrors({});
		setDomain(null);
		setBullsGo(null);
	}, [paddock]);

	if (!paddock) return null;

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudo rotar el potrero.');
		setErrors(fields);
		setDomain(message);
		setPreview(null);
	};

	const review = async () => {
		if (target === '') {
			setErrors({ to_paddock_id: 'Elegí a qué potrero van.' });
			return;
		}

		setChecking(true);
		try {
			setPreview(await paddockPreviews.rotation(paddock.id, Number(target), selected, date));
			setErrors({});
			setDomain(null);
		} catch (error) {
			fail(error);
		} finally {
			setChecking(false);
		}
	};

	const confirm = async () => {
		try {
			const moves = await mutateAsync({
				fromPaddockId: paddock.id,
				toPaddockId: Number(target),
				batchIds: selected,
				date,
				bullsStay: bullsGo === null ? undefined : !bullsGo
			});
			enqueueSnackbar(
				`${moves.length === 1 ? '1 lote pasó' : `${moves.length} lotes pasaron`} a ${moves[0]?.to?.name ?? 'su nuevo potrero'}.`,
				{ variant: 'success' }
			);
			onClose();
		} catch (error) {
			fail(error);
		}
	};

	return (
		<CatalogDialogFrame
			open
			title={`Rotar ${paddock.name}`}
			onClose={onClose}
			onSubmit={preview ? confirm : review}
			submitLabel={preview ? 'Confirmar' : 'Revisar'}
			pending={isPending || checking}
			error={domain}
			extraActions={
				preview && (
					<Button
						variant="text"
						onClick={() => setPreview(null)}
						sx={TEXT_BUTTON}
					>
						Cambiar
					</Button>
				)
			}
		>
			{preview ? (
				<Stack spacing={2}>
					<MovePreviewSummary moves={preview} />
					<BullsGoWithBatchField
						moves={preview}
						value={bullsGo}
						onChange={setBullsGo}
					/>
				</Stack>
			) : (
				<Stack spacing={2}>
					<PaddockSelect
						value={target}
						onChange={(v) => {
							setTarget(v);
							setErrors({});
						}}
						label="A qué potrero van"
						excludeId={paddock.id}
						error={errors.to_paddock_id}
					/>
					<TextField
						type="date"
						label="Fecha"
						variant="filled"
						fullWidth
						value={date}
						onChange={(e) => {
							setDate(e.target.value);
							setErrors({});
						}}
						InputProps={{ sx: { bgcolor: 'action.hover' } }}
						inputProps={{ max: todayIso() }}
						InputLabelProps={{ shrink: true }}
						error={!!errors.date}
						helperText={errors.date}
					/>
					<RotateBatchChecklist
						batches={paddock.batches}
						selected={selected}
						onChange={setSelected}
						error={errors.batch_ids}
					/>
				</Stack>
			)}
		</CatalogDialogFrame>
	);
}
