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
import JoinServiceChoiceField from '../move/JoinServiceChoiceField';
import SplitBullsField from '../move/SplitBullsField';
import MovePlaceReviewSection from '../move/MovePlaceReviewSection';
import MovePreviewSummary from '../move/MovePreviewSummary';
import { useMovePlaceStep } from '../move/useMovePlaceStep';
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
	// A juntada in the target paddock: the service the batches without bulls join.
	const [joinOrderId, setJoinOrderId] = useState<number | null>(null);
	// Two services splitting up: the bulls that go, when not each order its own.
	const [bullIdsGoing, setBullIdsGoing] = useState<number[] | null>(null);

	const bullsStay = bullsGo === null ? undefined : !bullsGo;
	const place = useMovePlaceStep({
		target: { kind: 'rotation', fromPaddockId: paddock?.id ?? 0, toPaddockId: Number(target), batchIds: selected },
		date,
		bullsStay,
		joinOrderId,
		enabled: !!paddock && preview !== null && target !== '',
		onAnswer: () => setDomain(null)
	});

	useEffect(() => {
		if (!paddock) return;

		setTarget('');
		setDate(todayIso());
		setSelected(paddock.batches.map((b) => b.id));
		setPreview(null);
		setErrors({});
		setDomain(null);
		setBullsGo(null);
		setJoinOrderId(null);
		setBullIdsGoing(null);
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
		if (preview?.some((m) => m.joinChoice) && joinOrderId === null) {
			setDomain('Elegí a qué servicio se suman los lotes sin toros.');
			return;
		}

		const missing = place.validate();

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
				bullsStay,
				placeDecisions: place.payload(),
				join: { joinOrderId, bullIdsGoing: bullIdsGoing ?? undefined }
			});
			enqueueSnackbar(
				`${moves.length === 1 ? '1 lote pasó' : `${moves.length} lotes pasaron`} a ${moves[0]?.to?.name ?? 'su nuevo potrero'}.`,
				{ variant: 'success' }
			);
			onClose();
		} catch (error) {
			// An answer of the place review the backend objected to stays on its block.
			if (!place.decisions.takeServerErrors(readApiErrors(error).fields)) fail(error);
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
					<JoinServiceChoiceField
						moves={preview}
						value={joinOrderId}
						onChange={(id) => {
							setJoinOrderId(id);
							setDomain(null);
						}}
					/>
					<BullsGoWithBatchField
						moves={preview}
						value={bullsGo}
						onChange={(go) => {
							setBullsGo(go);
							// Who meets the bulls changes with this answer: what was missing may no longer be.
							setDomain(null);
						}}
					/>
					<SplitBullsField
						moves={preview}
						bullsGo={bullsGo ?? preview.filter((m) => m.service).every((m) => m.service!.bullsGoByDefault)}
						value={bullIdsGoing}
						onChange={setBullIdsGoing}
					/>
					<MovePlaceReviewSection step={place} />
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
