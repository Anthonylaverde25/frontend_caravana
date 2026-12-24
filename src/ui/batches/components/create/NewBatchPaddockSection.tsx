import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { NewBatchEntry, NewBatchPaddock } from './newBatchPaddock';

interface NewBatchPaddockSectionProps {
	paddock: NewBatchPaddock;
	/** The service the batch is with when two share the paddock; null until the user picks one. */
	joinOrderId: number | null;
	onJoinOrderChange: (orderId: number) => void;
	/** Whether its females enter that service; null until the user says it. */
	entry: NewBatchEntry | null;
	onEntryChange: (entry: NewBatchEntry) => void;
	showError: boolean;
}

const ENTRY_LABEL: Record<NewBatchEntry, string> = {
	INCLUDE: 'Entran al servicio',
	ACCEPT: 'Quedan con los toros, pero no lo planifiqué'
};

const optionSx = { fontSize: 'data' } as const;

/**
 * What it means to create a batch where bulls are loose: the females that go into it are with them.
 * The user says if they enter the service and, with two services in the paddock, which one.
 */
export default function NewBatchPaddockSection({
	paddock,
	joinOrderId,
	onJoinOrderChange,
	entry,
	onEntryChange,
	showError
}: NewBatchPaddockSectionProps) {
	const { service } = paddock;

	if (!service) return null;

	const options = [service, ...service.together];

	return (
		<Stack
			spacing={0.5}
			sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}
		>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
				{`En ${paddock.name} están los toros de ${options.map((o) => o.code).join(' y ')}.`}
			</Typography>
			{options.length > 1 && (
				<>
					<Typography sx={optionSx}>¿Con cuáles queda el lote?</Typography>
					<RadioGroup
						row
						value={joinOrderId === null ? '' : String(joinOrderId)}
						onChange={(e) => onJoinOrderChange(Number(e.target.value))}
					>
						{options.map((o) => (
							<FormControlLabel
								key={o.orderId}
								value={String(o.orderId)}
								control={<Radio size="small" />}
								label={<Typography sx={{ ...optionSx, fontVariantNumeric: 'tabular-nums' }}>{o.code}</Typography>}
							/>
						))}
					</RadioGroup>
					{showError && joinOrderId === null && (
						<Typography sx={{ fontSize: 'support', color: 'error.main' }}>
							Elegí con qué toros queda el lote.
						</Typography>
					)}
				</>
			)}
			<Typography sx={optionSx}>¿Qué hacemos con las hembras que entren a este lote?</Typography>
			<RadioGroup
				value={entry ?? ''}
				onChange={(e) => onEntryChange(e.target.value as NewBatchEntry)}
			>
				{(Object.keys(ENTRY_LABEL) as NewBatchEntry[]).map((option) => (
					<FormControlLabel
						key={option}
						value={option}
						control={
							<Radio
								size="small"
								sx={{ py: 0.5 }}
							/>
						}
						label={<Typography sx={optionSx}>{ENTRY_LABEL[option]}</Typography>}
					/>
				))}
			</RadioGroup>
			{showError && entry === null && (
				<Typography sx={{ fontSize: 'support', color: 'error.main' }}>
					Decí si entran al servicio.
				</Typography>
			)}
		</Stack>
	);
}
