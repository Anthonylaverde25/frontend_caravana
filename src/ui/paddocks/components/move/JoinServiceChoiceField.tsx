import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';

interface JoinServiceChoiceFieldProps {
	moves: PaddockMove[];
	/** null until the user picks one. */
	value: number | null;
	onChange: (orderId: number) => void;
	error?: string | null;
}

/**
 * Two services share the target paddock (a juntada) and the batch brings no bulls of its own: it
 * joins one of them, and only the user knows which. Asked once for the whole move.
 */
export default function JoinServiceChoiceField({ moves, value, onChange, error }: JoinServiceChoiceFieldProps) {
	const asking = moves.filter((m) => m.joinChoice);

	if (asking.length === 0) return null;

	const options = asking[0].joinChoice!.options;
	const names = asking.map((m) => m.batch.name).join(', ');

	return (
		<Stack sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
				{`Ahí están los toros de ${options.map((o) => o.code).join(' y ')}: ¿a qué servicio se suma ${names}?`}
			</Typography>
			<RadioGroup
				row
				value={value === null ? '' : String(value)}
				onChange={(e) => onChange(Number(e.target.value))}
			>
				{options.map((o) => (
					<FormControlLabel
						key={o.orderId}
						value={String(o.orderId)}
						control={<Radio size="small" />}
						label={<Typography sx={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{o.code}</Typography>}
					/>
				))}
			</RadioGroup>
			<Typography sx={{ fontSize: '0.78rem', color: error ? 'error.main' : 'text.secondary' }}>
				{error ??
					'Queda con los toros de esa orden desde la fecha del movimiento; el otro servicio sigue como está.'}
			</Typography>
		</Stack>
	);
}
