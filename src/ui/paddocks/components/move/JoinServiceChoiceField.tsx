import { Fragment } from 'react';
import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import ServiceOrderCodeLink from '@/ui/gestation/components/service-order-drawer/ServiceOrderCodeLink';

interface JoinServiceChoiceFieldProps {
	moves: PaddockMove[];
	/** null until the user picks one. */
	value: number | null;
	onChange: (orderId: number) => void;
	error?: string | null;
}

const listed = (items: string[]) =>
	items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;

/**
 * Two services share the target paddock (a juntada) and the batch brings no bulls of its own. In the
 * field it is with every bull there; what only the user knows is which order takes it to the tacto.
 * Asked once for the whole move; whether it was planned is asked right below, in the place review.
 */
export default function JoinServiceChoiceField({ moves, value, onChange, error }: JoinServiceChoiceFieldProps) {
	const asking = moves.filter((m) => m.joinChoice);

	if (asking.length === 0) return null;

	const options = asking[0].joinChoice!.options;
	const names = asking.map((m) => m.batch.name).join(', ');
	const plural = asking.length > 1;
	const bullCount = options.reduce((n, o) => n + o.bulls.length, 0);
	const where = asking[0].to?.name ?? 'el potrero';
	const withBulls = options.filter((o) => o.bulls.length > 0);

	return (
		<Stack
			spacing={0.5}
			sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}
		>
			<Typography sx={{ fontSize: 'data' }}>
				{`${names} ${plural ? 'van' : 'va'} a quedar con ${bullCount > 0 ? `los ${bullCount} toros` : 'los toros'} de ${where}`}
				{withBulls.map((o, i) => (
					<Fragment key={o.orderId}>
						{i === 0 ? ': ' : i === withBulls.length - 1 ? ' y ' : ', '}
						{`${listed(o.bulls)} (`}
						<ServiceOrderCodeLink
							orderId={o.orderId}
							code={o.code}
						/>
						{')'}
					</Fragment>
				))}
				{'. Mientras sigan juntos, todos son posibles padres.'}
			</Typography>
			<Typography sx={{ fontSize: 'data', fontWeight: 600, pt: 0.5 }}>
				{`¿Qué servicio ${plural ? 'los' : 'lo'} lleva al tacto?`}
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
						label={<Typography sx={{ fontSize: 'data', fontVariantNumeric: 'tabular-nums' }}>{o.code}</Typography>}
					/>
				))}
			</RadioGroup>
			<Typography sx={{ fontSize: 'support', color: error ? 'error.main' : 'text.secondary' }}>
				{error ?? 'Esa orden le hace el tacto desde la fecha del movimiento; el otro servicio sigue como está.'}
			</Typography>
		</Stack>
	);
}
