import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { paddockPreviews, useRotatePaddock } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import PaddockSelect from '../shared/PaddockSelect';
import GroupMoveReviewStep from '../move/GroupMoveReviewStep';
import { useGroupMoveReview } from '../move/useGroupMoveReview';
import BatchChecklist from '../shared/BatchChecklist';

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
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [checking, setChecking] = useState(false);
	const review = useGroupMoveReview({
		target: { kind: 'rotation', fromPaddockId: paddock?.id ?? 0, toPaddockId: Number(target), batchIds: selected },
		date,
		enabled: !!paddock && target !== '',
		onAnswer: () => setDomain(null)
	});

	useEffect(() => {
		if (!paddock) return;

		setTarget('');
		setDate(todayIso());
		setSelected(paddock.batches.map((b) => b.id));
		setErrors({});
		setDomain(null);
		review.reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps -- only when the dialog opens for a paddock
	}, [paddock]);

	if (!paddock) return null;

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudo rotar el potrero.');
		setErrors(fields);
		setDomain(message);
		review.setPreview(null);
	};

	const check = async () => {
		if (target === '') {
			setErrors({ to_paddock_id: 'Elegí a qué potrero van.' });
			return;
		}

		setChecking(true);
		try {
			review.setPreview(await paddockPreviews.rotation(paddock.id, Number(target), selected, date));
			setErrors({});
			setDomain(null);
		} catch (error) {
			fail(error);
		} finally {
			setChecking(false);
		}
	};

	const confirm = async () => {
		const missing = review.validate();

		if (missing) {
			setDomain(missing);
			return;
		}

		try {
			const moves = await mutateAsync({
				fromPaddockId: paddock.id,
				toPaddockId: Number(target),
				batchIds: selected,
				date,
				...review.answers()
			});
			enqueueSnackbar(
				`${moves.length === 1 ? '1 lote pasó' : `${moves.length} lotes pasaron`} a ${moves[0]?.to?.name ?? 'su nuevo potrero'}.`,
				{ variant: 'success' }
			);
			review.lone.afterMove(review.preview ?? moves, onClose);
		} catch (error) {
			// An answer of the place review the backend objected to stays on its block.
			if (!review.place.decisions.takeServerErrors(readApiErrors(error).fields)) fail(error);
		}
	};

	return (
		<>
		<CatalogDialogFrame
			open={!review.lone.following}
			title={`Rotar ${paddock.name}`}
			onClose={onClose}
			onSubmit={review.preview ? confirm : check}
			submitLabel={review.preview ? 'Confirmar' : 'Revisar'}
			pending={isPending || checking}
			error={domain}
			extraActions={
				review.preview && (
					<Button
						variant="text"
						onClick={() => review.setPreview(null)}
						sx={TEXT_BUTTON}
					>
						Cambiar
					</Button>
				)
			}
		>
			{review.preview ? (
				<GroupMoveReviewStep review={review} />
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
					<BatchChecklist
						title="Lotes que rotan"
						batches={paddock.batches}
						selected={selected}
						onChange={setSelected}
						error={errors.batch_ids}
					/>
				</Stack>
			)}
		</CatalogDialogFrame>
		{review.lone.dialog}
		</>
	);
}
