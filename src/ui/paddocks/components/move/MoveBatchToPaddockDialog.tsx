import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { CurrentPaddock } from '@/core/paddocks/domain/entities/Paddock';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { PaddockMoveSource } from '@/core/paddocks/domain/repositories/IPaddockRepository';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { paddockPreviews, useMoveBatchToPaddock } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import PaddockSelect, { NO_PADDOCK } from '../shared/PaddockSelect';
import BullsGoWithBatchField from './BullsGoWithBatchField';
import JoinServiceChoiceField from './JoinServiceChoiceField';
import SplitBullsField from './SplitBullsField';
import LoneBullsProposalField from './LoneBullsProposalField';
import { useLoneBullsFollowUp } from './useLoneBullsFollowUp';
import { sameDaySplitAsked } from './SameDaySplitQuestion';
import MovePlaceReviewSection from './MovePlaceReviewSection';
import MovePreviewSummary from './MovePreviewSummary';
import { useMovePlaceStep } from './useMovePlaceStep';

interface MoveBatchToPaddockDialogProps {
	open: boolean;
	onClose: () => void;
	batch: { id: number; name: string; currentPaddock: CurrentPaddock | null };
	/** Preselected paddock and date (the last paddock of an empty batch that received animals). */
	initialPaddockId?: number | null;
	initialDate?: string;
	source?: PaddockMoveSource;
}

const TEXT_BUTTON = { fontWeight: 600, color: 'primary.main', textTransform: 'none' } as const;

/**
 * "Cambiar de potrero": paddock and date (today, editable backwards), then a review of only what
 * changes. The main button validates on click; the backend answers each field.
 */
export default function MoveBatchToPaddockDialog({
	open,
	onClose,
	batch,
	initialPaddockId = null,
	initialDate,
	source = 'MANUAL'
}: MoveBatchToPaddockDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useMoveBatchToPaddock();
	const [paddock, setPaddock] = useState('');
	const [date, setDate] = useState(todayIso());
	const [preview, setPreview] = useState<PaddockMove | null>(null);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [checking, setChecking] = useState(false);
	// P22: null until the user changes the default answer for the bulls of a served batch.
	const [bullsGo, setBullsGo] = useState<boolean | null>(null);
	// A juntada in the target paddock: the service a batch without bulls joins.
	const [joinOrderId, setJoinOrderId] = useState<number | null>(null);
	// Two services splitting up: the bulls that go, when not each order its own.
	const [bullIdsGoing, setBullIdsGoing] = useState<number[] | null>(null);
	// A juntada splitting up the day it began: whether they were together at all.
	const [sameDayTogether, setSameDayTogether] = useState<boolean | null>(null);
	const lone = useLoneBullsFollowUp();

	useEffect(() => {
		if (!open) return;

		setPaddock(initialPaddockId ? String(initialPaddockId) : '');
		setDate(initialDate ?? todayIso());
		setPreview(null);
		setErrors({});
		setDomain(null);
		setBullsGo(null);
		setJoinOrderId(null);
		setBullIdsGoing(null);
		setSameDayTogether(null);
		lone.reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, initialPaddockId, initialDate]);

	const paddockId = paddock === NO_PADDOCK || paddock === '' ? null : Number(paddock);
	const bullsStay = bullsGo === null ? undefined : !bullsGo;
	const place = useMovePlaceStep({
		target: { kind: 'move', batchId: batch.id, paddockId },
		date,
		bullsStay,
		joinOrderId,
		enabled: open && preview !== null && paddockId !== null,
		onAnswer: () => setDomain(null)
	});

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudo cambiar de potrero.');
		setErrors(fields);
		setDomain(message ?? fields.batch_id ?? null);
		setPreview(null);
	};

	const review = async () => {
		if (paddock === '') {
			setErrors({ paddock_id: 'Elegí a qué potrero va.' });
			return;
		}

		setChecking(true);
		try {
			setPreview(await paddockPreviews.move(batch.id, paddockId, date));
			setErrors({});
			setDomain(null);
		} catch (error) {
			fail(error);
		} finally {
			setChecking(false);
		}
	};

	const confirm = async () => {
		if (preview?.joinChoice && joinOrderId === null) {
			setDomain('Elegí qué servicio lo lleva al tacto.');
			return;
		}

		const goes = bullsGo ?? [preview].filter((m) => m?.service).every((m) => m!.service!.bullsGoByDefault);

		if (preview && sameDaySplitAsked([preview], goes) && sameDayTogether === null) {
			setDomain('Contá si llegaron a estar juntos los dos servicios.');
			return;
		}

		const loneMissing = lone.missing(preview ? [preview] : null);

		if (loneMissing) {
			setDomain(loneMissing);
			return;
		}

		const missing = place.validate();

		if (missing) {
			setDomain(missing);
			return;
		}

		try {
			const done = await mutateAsync({
				batchId: batch.id,
				paddockId,
				date,
				source,
				bullsStay,
				placeDecisions: place.payload(),
				join: { joinOrderId, bullIdsGoing: bullIdsGoing ?? undefined, sameDayTogether }
			});
			enqueueSnackbar(done.to ? `${batch.name} está en ${done.to.name}.` : `${batch.name} quedó sin potrero.`, {
				variant: 'success'
			});
			lone.afterMove([preview!], onClose);
		} catch (error) {
			// An answer of the place review the backend objected to stays on its block.
			if (!place.decisions.takeServerErrors(readApiErrors(error).fields)) fail(error);
		}
	};

	return (
		<>
		<CatalogDialogFrame
			open={open && !lone.following}
			title={`Cambiar de potrero · ${batch.name}`}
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
					<MovePreviewSummary moves={[preview]} />
					<JoinServiceChoiceField
						moves={[preview]}
						value={joinOrderId}
						onChange={(id) => {
							setJoinOrderId(id);
							setDomain(null);
						}}
					/>
					<BullsGoWithBatchField
						moves={[preview]}
						value={bullsGo}
						onChange={(go) => {
							setBullsGo(go);
							// Who meets the bulls changes with this answer: what was missing may no longer be.
							setDomain(null);
						}}
					/>
					<SplitBullsField
						moves={[preview]}
						bullsGo={bullsGo ?? [preview].filter((m) => m.service).every((m) => m.service!.bullsGoByDefault)}
						value={bullIdsGoing}
						onChange={setBullIdsGoing}
						together={sameDayTogether}
						onTogetherChange={(answer) => {
							setSameDayTogether(answer);
							setDomain(null);
						}}
					/>
					<LoneBullsProposalField
						moves={[preview]}
						value={lone.answer}
						onChange={(answer) => {
							lone.setAnswer(answer);
							setDomain(null);
						}}
					/>
					<MovePlaceReviewSection step={place} />
				</Stack>
			) : (
				<Stack spacing={2}>
					<PaddockSelect
						value={paddock}
						onChange={(v) => {
							setPaddock(v);
							setErrors({});
						}}
						label="A qué potrero va"
						allowNone={batch.currentPaddock !== null}
						excludeId={batch.currentPaddock?.id ?? null}
						error={errors.paddock_id}
						helperText={
							batch.currentPaddock
								? `Hoy está en ${batch.currentPaddock.name}.`
								: 'Hoy no está en ningún potrero.'
						}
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
						helperText={errors.date ?? 'Si lo movieron otro día, cambiá la fecha.'}
					/>
				</Stack>
			)}
		</CatalogDialogFrame>
		{lone.dialog}
		</>
	);
}
