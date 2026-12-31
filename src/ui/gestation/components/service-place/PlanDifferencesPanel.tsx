import { Alert, Box, FormControlLabel, MenuItem, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import type { BullAnswerValue, PlanDifference, ServicePlace } from '@/core/service-orders/domain/entities/ServicePlace';

export interface BullOption {
	id: number;
	tag: string;
}

interface BullAnswerProps {
	bull: { id: number; tag: string };
	answer: BullAnswerValue | undefined;
	onAnswer: (answer: BullAnswerValue) => void;
	bullOptions: BullOption[];
	/** Bulls already in the order: not offered again. */
	taken: number[];
}

interface PlanDifferencesPanelProps {
	differences: PlanDifference[];
	place: ServicePlace;
	onChoosePlace: (place: ServicePlace) => void;
	/** The bulls the order starts with, after the user's answers. */
	maleIds: number[];
	bullAnswers: Record<number, BullAnswerValue>;
	onBullAnswer: (bullId: number, answer: BullAnswerValue) => void;
	bullOptions: BullOption[];
	errors: Record<string, string>;
	/** What also changed and is only told: females that await their tacto in another order. */
	notices: string[];
	/** The start is stopped: the plan is not as it was. */
	stopped: boolean;
	/** It starts before its day, asked apart: the rest is what goes as planned. */
	startsEarly?: boolean;
}

const named = (value: PlanDifference['planned'] | PlanDifference['today']) =>
	value && typeof value === 'object' ? value : null;

/**
 * What changed since the order was planned (P8): another paddock, other heads, a bull no longer fit.
 * Each one says what was planned and what there is today, and the user picks how to go on.
 */
export default function PlanDifferencesPanel({
	differences,
	place,
	onChoosePlace,
	maleIds,
	bullAnswers,
	onBullAnswer,
	bullOptions,
	errors,
	notices,
	stopped,
	startsEarly = false
}: PlanDifferencesPanelProps) {
	const told = notices.map((line) => (
		<Alert
			key={line}
			severity="warning"
			sx={{ fontSize: 'support', py: 0.5 }}
		>
			{line}
		</Alert>
	));

	if (differences.length === 0) {
		if (stopped || told.length > 0) return told;

		return (
			<Alert
				severity="success"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				{startsEarly ? 'Lo demás sigue como se planificó.' : 'Todo sigue como se planificó.'}
			</Alert>
		);
	}

	return (
		<Stack spacing={1.5}>
			<Typography
				variant="subtitle2"
				sx={{ fontWeight: 600 }}
			>
				Diferencias con el plan
			</Typography>
			{differences.map((d) => {
				const key = d.code === 'BULL_NOT_FIT' ? `bull:${d.bull?.id}` : d.code;
				return (
					<Box
						key={key}
						sx={{
							border: 1,
							borderColor: errors[key] ? 'error.main' : 'divider',
							borderRadius: '6px',
							p: 2
						}}
					>
						<Typography
							variant="body2"
							sx={{ fontWeight: 600 }}
						>
							{d.message}
						</Typography>
						{d.code === 'PADDOCK' && (
							<PaddockAnswer
								difference={d}
								place={place}
								onChoosePlace={onChoosePlace}
							/>
						)}
						{d.code === 'BULL_NOT_FIT' && d.bull && (
							<BullAnswer
								bull={d.bull}
								answer={bullAnswers[d.bull.id]}
								onAnswer={(answer) => onBullAnswer(d.bull!.id, answer)}
								bullOptions={bullOptions}
								taken={maleIds}
							/>
						)}
						{errors[key] && (
							<Typography
								variant="caption"
								sx={{ color: 'error.main' }}
							>
								{errors[key]}
							</Typography>
						)}
					</Box>
				);
			})}
			{told}
		</Stack>
	);
}

function PaddockAnswer({
	difference,
	place,
	onChoosePlace
}: {
	difference: PlanDifference;
	place: ServicePlace;
	onChoosePlace: (place: ServicePlace) => void;
}) {
	const planned = named(difference.planned);
	const today = named(difference.today);
	// Where it is today, said explicitly: with no place a planned order goes to its planned paddock.
	const stay: ServicePlace = today ? { mode: 'PADDOCK', paddockId: today.id } : { mode: 'UNREGISTERED' };
	const isStay = today ? place.mode === 'PADDOCK' && place.paddockId === today.id : place.mode === 'UNREGISTERED';
	const value =
		place.mode === 'PADDOCK' && place.paddockId === planned?.id
			? 'MOVE_TO_PLANNED'
			: isStay
				? 'STAY_WHERE_IT_IS'
				: '';

	return (
		<RadioGroup
			value={value}
			onChange={(e) =>
				onChoosePlace(
					e.target.value === 'MOVE_TO_PLANNED' && planned ? { mode: 'PADDOCK', paddockId: planned.id } : stay
				)
			}
		>
			<FormControlLabel
				value="MOVE_TO_PLANNED"
				control={<Radio size="small" />}
				label={<Typography variant="body2">Llevar el lote a {planned?.name}, como se planificó</Typography>}
			/>
			<FormControlLabel
				value="STAY_WHERE_IT_IS"
				control={<Radio size="small" />}
				label={<Typography variant="body2">Hacerlo donde está hoy{today ? ` (${today.name})` : ''}</Typography>}
			/>
		</RadioGroup>
	);
}

function BullAnswer({ bull, answer, onAnswer, bullOptions, taken }: BullAnswerProps) {
	const others = bullOptions.filter((b) => b.id !== bull.id && (b.id === answer || !taken.includes(b.id)));

	return (
		<Stack
			spacing={1}
			sx={{ mt: 1, maxWidth: 420 }}
		>
			<RadioGroup
				value={answer === 'REMOVE' ? 'REMOVE' : ''}
				onChange={() => onAnswer('REMOVE')}
			>
				<FormControlLabel
					value="REMOVE"
					control={<Radio size="small" />}
					label={<Typography variant="body2">Sacarlo de la orden</Typography>}
				/>
			</RadioGroup>
			<TextField
				select
				fullWidth
				variant="filled"
				size="small"
				label="O cambiarlo por otro toro"
				value={typeof answer === 'number' ? answer : ''}
				onChange={(e) => onAnswer(Number(e.target.value))}
				InputProps={{ sx: { bgcolor: 'action.hover' } }}
			>
				{others.map((b) => (
					<MenuItem
						key={b.id}
						value={b.id}
					>
						{b.tag}
					</MenuItem>
				))}
				{others.length === 0 && (
					<MenuItem
						value=""
						disabled
					>
						No hay otros toros aptos.
					</MenuItem>
				)}
			</TextField>
		</Stack>
	);
}
