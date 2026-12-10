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
import type { PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';
import PaddockSelect from '@/ui/paddocks/components/shared/PaddockSelect';
import SetAsideBatchField from './SetAsideBatchField';
import { PLACE_ACTION_LABEL } from './placeLabels';
import type { PlaceDecisionDraft } from './usePlaceDecisions';

const SHOWN_TAGS = 12;

interface PlaceGroupDecisionProps {
	group: PlaceGroup;
	draft: PlaceDecisionDraft | undefined;
	onChange: (patch: Partial<PlaceDecisionDraft>) => void;
	/** The paddock of the service: a moved batch goes elsewhere. */
	placePaddockId: number | null;
	/** Batches in the place: never where the females are set aside. */
	placeBatchIds: number[];
	error?: string;
}

/** One group of the place review waiting for an answer, with the field its answer needs. */
export default function PlaceGroupDecision({
	group,
	draft,
	onChange,
	placePaddockId,
	placeBatchIds,
	error
}: PlaceGroupDecisionProps) {
	const action = draft?.action ?? group.default ?? group.options[0];
	const extra = group.caravans.length - SHOWN_TAGS;

	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', p: 2 }}>
			<Typography
				variant="body2"
				sx={{ fontWeight: 700 }}
			>
				{group.message}
			</Typography>
			{group.caravans.length > 0 && (
				<Stack
					direction="row"
					flexWrap="wrap"
					gap={0.5}
					sx={{ mt: 1 }}
				>
					{group.caravans.slice(0, SHOWN_TAGS).map((c) => (
						<Chip
							key={c.id}
							size="small"
							label={c.reason ? `${c.tag} · ${c.reason}` : c.tag}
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
				row
				value={action}
				onChange={(e) => onChange({ action: e.target.value as PlaceDecisionDraft['action'] })}
				sx={{ mt: 1 }}
			>
				{group.options.map((option) => (
					<FormControlLabel
						key={option}
						value={option}
						control={<Radio size="small" />}
						label={
							<Typography variant="body2">
								{PLACE_ACTION_LABEL[option]}
								{option === group.default ? ' (sugerido)' : ''}
							</Typography>
						}
					/>
				))}
			</RadioGroup>

			<Box sx={{ pl: 0.5, maxWidth: 420 }}>
				{action === 'SET_ASIDE' && (
					<SetAsideBatchField
						value={draft?.destinationBatchId ?? null}
						label={draft?.destinationBatchName ?? null}
						excludeIds={placeBatchIds}
						subtitle={`${group.caravans.length} ${group.caravans.length === 1 ? 'hembra' : 'hembras'} que no van al servicio`}
						onPick={(id, name) => onChange({ destinationBatchId: id, destinationBatchName: name })}
					/>
				)}
				{action === 'MOVE' && (
					<PaddockSelect
						label="Potrero al que va el lote"
						value={draft?.destinationPaddockId ? String(draft.destinationPaddockId) : ''}
						onChange={(id) => onChange({ destinationPaddockId: id ? Number(id) : null })}
						excludeId={placePaddockId}
					/>
				)}
				{action === 'ACCEPT' && (
					<TextField
						fullWidth
						variant="filled"
						size="small"
						label="Motivo (opcional)"
						value={draft?.reason ?? ''}
						onChange={(e) => onChange({ reason: e.target.value })}
						inputProps={{ maxLength: 255 }}
						helperText="Queda una novedad en la orden con estas hembras."
						InputProps={{ sx: { bgcolor: 'action.hover' } }}
					/>
				)}
			</Box>
			{error && (
				<FormHelperText
					error
					sx={{ mt: 1 }}
				>
					{error}
				</FormHelperText>
			)}
		</Box>
	);
}
