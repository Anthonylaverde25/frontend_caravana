import { useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { LooseBatch, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { paddockPreviews, useBringBatchesToPaddock } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import GroupMoveReviewStep from '../move/GroupMoveReviewStep';
import { useGroupMoveReview } from '../move/useGroupMoveReview';
import BatchChecklist from '../shared/BatchChecklist';

interface BringBatchesDialogProps {
	paddock: Pick<PaddockOccupancy, 'id' | 'name'>;
	/** Batches that are in no paddock today, the empty ones included. */
	batches: LooseBatch[];
	onClose: () => void;
}

/**
 * «Traer lotes sin potrero»: the marked batches enter this paddock together, on one date, after the
 * same review as any move (who they share with, the bulls that are there). Mounted only while open.
 */
export default function BringBatchesDialog({ paddock, batches, onClose }: BringBatchesDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useBringBatchesToPaddock();
	const [selected, setSelected] = useState<number[]>(() => (batches.length === 1 ? [batches[0].id] : []));
	const [date, setDate] = useState(todayIso());
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [checking, setChecking] = useState(false);
	const review = useGroupMoveReview({
		target: { kind: 'bring', toPaddockId: paddock.id, batchIds: selected },
		date,
		enabled: true,
		onAnswer: () => setDomain(null)
	});

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudieron traer los lotes.');
		setErrors(fields);
		// A batch or the paddock refused has no field here: it is told above the footer.
		setDomain(message ?? fields.batch_id ?? fields.paddock_id ?? fields.join_order_id ?? null);
		review.reset();
	};

	const check = async () => {
		if (selected.length === 0) {
			setErrors({ batch_ids: 'Marcá al menos un lote para traer.' });
			return;
		}

		setChecking(true);
		try {
			review.setPreview(await paddockPreviews.bring(paddock.id, selected, date));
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
			const moves = await mutateAsync({ paddockId: paddock.id, batchIds: selected, date, ...review.answers() });
			enqueueSnackbar(
				`${moves.length === 1 ? `${moves[0].batch.name} entró` : `${moves.length} lotes entraron`} a ${paddock.name}.`,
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
			title={`Traer lotes a ${paddock.name}`}
			onClose={onClose}
			onSubmit={review.preview ? confirm : check}
			submitLabel={review.preview ? 'Confirmar' : 'Revisar'}
			pending={isPending || checking}
			error={domain}
			extraActions={
				review.preview && (
					<Button
						variant="text"
						onClick={() => {
							review.reset();
							setDomain(null);
						}}
						sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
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
					<BatchChecklist
						title="Lotes sin potrero"
						batches={batches}
						selected={selected}
						onChange={(ids) => {
							setSelected(ids);
							setErrors({});
							setDomain(null);
						}}
						error={errors.batch_ids}
					/>
					<TextField
						type="date"
						label="Fecha de entrada"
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
				</Stack>
			)}
		</CatalogDialogFrame>
		{review.lone.dialog}
		</>
	);
}
