import {
	Box,
	Chip,
	FormControlLabel,
	FormHelperText,
	Radio,
	RadioGroup,
	Stack,
	TextField,
	Typography
} from '@mui/material';
import type { PlaceAction, PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';
import PaddockSelect from '@/ui/paddocks/components/shared/PaddockSelect';
import SetAsideBatchField from '../service-place/SetAsideBatchField';
import type { PlaceDecisionDraft } from '../service-place/usePlaceDecisions';
import ReschedulePlanField from './ReschedulePlanField';
import { answerLabel, asksOnlyBreeding, asksPlanning } from './answerLabel';
import { mayStayInPaddock, setAsideCategories, setAsideSubtitle } from './setAside';

const SHOWN_TAGS = 12;

interface VerificationQuestionProps {
	group: PlaceGroup;
	draft: PlaceDecisionDraft | undefined;
	onChange: (patch: Partial<PlaceDecisionDraft>) => void;
	/** The paddock of the service: a moved batch goes elsewhere. */
	placePaddockId: number | null;
	/** Batches in the place: never where the females are set aside. */
	placeBatchIds: number[];
	/** The ones that go to the service: nobody is set aside into them. */
	servedBatchIds: number[];
	error?: string;
	disabled?: boolean;
}

/** One question of the verification with its answers, none marked, and the field the answer needs. */
export default function VerificationQuestion({
	group,
	draft,
	onChange,
	placePaddockId,
	placeBatchIds,
	servedBatchIds,
	error,
	disabled
}: VerificationQuestionProps) {
	// The tags only help when the question is about some animals of the batch, each with its reason.
	const tags = group.caravans.filter((c) => c.reason);
	const extra = tags.length - SHOWN_TAGS;

	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', px: 2, py: 1.5 }}>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>{group.message}</Typography>
			{asksPlanning(group) && <Typography sx={{ fontSize: 'data', mt: 0.5 }}>¿Lo planificaste?</Typography>}
			{tags.length > 0 && (
				<Stack
					direction="row"
					flexWrap="wrap"
					gap={0.5}
					sx={{ mt: 1 }}
				>
					{tags.slice(0, SHOWN_TAGS).map((c) => (
						<Chip
							key={c.id}
							size="small"
							label={`${c.tag} · ${c.reason}`}
							sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'min' }}
						/>
					))}
					{extra > 0 && (
						<Chip
							size="small"
							variant="outlined"
							label={`+${extra}`}
						/>
					)}
				</Stack>
			)}
			<RadioGroup
				value={draft?.action ?? group.answer ?? ''}
				onChange={(e) => onChange({ action: e.target.value as PlaceAction })}
				sx={{ mt: 0.5 }}
			>
				{group.options.map((option) => (
					<Box key={option}>
						<FormControlLabel
							value={option}
							disabled={disabled}
							control={
								<Radio
									size="small"
									sx={{ py: 0.5 }}
								/>
							}
							label={
								<Typography sx={{ fontSize: 'data' }}>
									{answerLabel(
										option,
										group.kind,
										asksPlanning(group),
										asksOnlyBreeding(group),
										group.caravans.length === 1
									)}
									{option === group.default ? ' (sugerido)' : ''}
								</Typography>
							}
						/>
						{draft?.action === option && (
							<Box sx={{ pl: 3.5, pt: 0.5, pb: 1, maxWidth: 440, '&:empty': { display: 'none' } }}>
								{option === 'SET_ASIDE' && (
									<SetAsideBatchField
										value={draft.destinationBatchId ?? null}
										label={draft.destinationBatchName ?? null}
										excludeIds={mayStayInPaddock(group) ? servedBatchIds : placeBatchIds}
										categories={setAsideCategories(group)}
										subtitle={setAsideSubtitle(group)}
										onPick={(id, name) =>
											onChange({ destinationBatchId: id, destinationBatchName: name })
										}
									/>
								)}
								{option === 'MOVE' && (
									<PaddockSelect
										label="Potrero al que va el lote"
										value={draft.destinationPaddockId ? String(draft.destinationPaddockId) : ''}
										onChange={(id) => onChange({ destinationPaddockId: id ? Number(id) : null })}
										excludeId={placePaddockId}
										tellBulls
									/>
								)}
								{option === 'RESCHEDULE_PLAN' && (
									<ReschedulePlanField
										plan={group.plan ?? null}
										value={draft.date ?? ''}
										onChange={(date) => onChange({ date })}
									/>
								)}
								{option === 'ACCEPT' && group.kind === 'UNFIT_IN_SERVED' && (
									<TextField
										fullWidth
										variant="filled"
										size="small"
										label="Motivo (opcional)"
										value={draft.reason ?? ''}
										onChange={(e) => onChange({ reason: e.target.value })}
										inputProps={{ maxLength: 255 }}
										helperText="Queda una novedad en la orden con estas hembras."
										InputProps={{ sx: { bgcolor: 'action.hover' } }}
									/>
								)}
							</Box>
						)}
					</Box>
				))}
			</RadioGroup>
			{group.note && (
				<Typography sx={{ fontSize: 'support', color: 'text.secondary', mt: 0.5 }}>
					{['OTHER_BATCH', 'ENTRY_ELSEWHERE'].includes(group.kind)
						? `No puede entrar al servicio: ${group.note}`
						: group.note}
				</Typography>
			)}
			{error && (
				<FormHelperText
					error
					sx={{ mt: 0.5 }}
				>
					{/* The question is right above: it is not told twice. */}
					{error.includes(group.message) ? 'Elegí una respuesta.' : error}
				</FormHelperText>
			)}
		</Box>
	);
}
