import { Box, Chip, FormControlLabel, FormHelperText, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import type { PlaceAction, PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';
import PaddockSelect from '@/ui/paddocks/components/shared/PaddockSelect';
import SetAsideBatchField from '../service-place/SetAsideBatchField';
import type { PlaceDecisionDraft } from '../service-place/usePlaceDecisions';

const SHOWN_TAGS = 12;

/** How each answer reads: about a whole batch, or about the unfit females of one in service. */
export function answerLabel(action: PlaceAction, kind: PlaceGroup['kind']): string {
	switch (action) {
		case 'INCLUDE':
			return 'Entran al servicio';
		case 'MOVE':
			return 'Los muevo a otro potrero';
		case 'SET_ASIDE':
			return 'Las aparto a otro lote';
		case 'BULL_GOES':
			return 'Va con ellas';
		case 'TO_REPLACEMENT':
			return 'Reposición: quedan como futuras madres';
		case 'DECIDE_LATER':
			return 'Por ahora siguen igual: lo decido después del tacto';
		case 'BULL_STAYS':
			return 'No va: quedan con los toros que ya están ahí';
		default:
			return kind === 'UNFIT_IN_SERVED'
				? 'Quedan con los toros igual'
				: 'Quedan con los toros, pero no lo planifiqué';
	}
}

interface VerificationQuestionProps {
	group: PlaceGroup;
	draft: PlaceDecisionDraft | undefined;
	onChange: (patch: Partial<PlaceDecisionDraft>) => void;
	/** The paddock of the service: a moved batch goes elsewhere. */
	placePaddockId: number | null;
	/** Batches in the place: never where the females are set aside. */
	placeBatchIds: number[];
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
	error,
	disabled
}: VerificationQuestionProps) {
	// The tags only help when the question is about some animals of the batch, each with its reason.
	const tags = group.caravans.filter((c) => c.reason);
	const extra = tags.length - SHOWN_TAGS;

	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', px: 2, py: 1.5 }}>
			<Typography sx={{ fontSize: '0.9rem', fontWeight: 700 }}>{group.message}</Typography>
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
							sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.72rem' }}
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
							label={<Typography sx={{ fontSize: '0.875rem' }}>
								{answerLabel(option, group.kind)}
								{option === group.default ? ' (sugerido)' : ''}
							</Typography>}
						/>
						{draft?.action === option && (
							<Box sx={{ pl: 3.5, pb: 1, maxWidth: 440 }}>
								{option === 'SET_ASIDE' && (
									<SetAsideBatchField
										value={draft.destinationBatchId ?? null}
										label={draft.destinationBatchName ?? null}
										excludeIds={placeBatchIds}
										subtitle={`${group.caravans.length} ${group.caravans.length === 1 ? 'hembra' : 'hembras'} que no van al servicio`}
										onPick={(id, name) => onChange({ destinationBatchId: id, destinationBatchName: name })}
									/>
								)}
								{option === 'MOVE' && (
									<PaddockSelect
										label="Potrero al que va el lote"
										value={draft.destinationPaddockId ? String(draft.destinationPaddockId) : ''}
										onChange={(id) => onChange({ destinationPaddockId: id ? Number(id) : null })}
										excludeId={placePaddockId}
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
				<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', mt: 0.5 }}>
					{group.kind === 'HEIFERS' ? group.note : `No puede entrar al servicio: ${group.note}`}
				</Typography>
			)}
			{error && (
				<FormHelperText
					error
					sx={{ mt: 0.5 }}
				>
					{error}
				</FormHelperText>
			)}
		</Box>
	);
}
