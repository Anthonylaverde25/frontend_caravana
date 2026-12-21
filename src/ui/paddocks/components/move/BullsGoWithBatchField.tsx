import { Alert, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import OrderCodes from './OrderCodes';

interface BullsGoWithBatchFieldProps {
	moves: PaddockMove[];
	/** null: nobody answered, each order follows its default. */
	value: boolean | null;
	onChange: (go: boolean) => void;
}

const names = (list: { name: string | null }[]) => list.map((b) => b.name ?? 'un lote').join(', ');

/**
 * P22: the bulls of the order serving the moved batches go with them, marked, unmarkable. The text
 * says what each answer does: who stops being in service and from when.
 */
export default function BullsGoWithBatchField({ moves, value, onChange }: BullsGoWithBatchFieldProps) {
	const services = [...new Map(moves.filter((m) => m.service).map((m) => [m.service!.orderId, m.service!])).values()];

	if (services.length === 0) return null;

	const movingIds = new Set(moves.map((m) => m.batch.id));
	const go = value ?? services.every((s) => s.bullsGoByDefault);
	const leftBehind = services.flatMap((s) => s.servedBatches).filter((b) => !movingIds.has(b.id));
	const moving = moves.filter((m) => m.service);
	const date = formatDate(moves[0]?.date ?? null);
	const from = moves[0]?.from?.paddockName ?? 'donde están';

	// Another order's bulls where they go: a juntada, told instead of «sigue sin cortes».
	const joinings = services.flatMap((s) => s.joinings);
	const consequence = go
		? joinings.length > 0
			? [
					...(leftBehind.length > 0
						? [`${names(leftBehind)} se queda sin toros: deja de estar en servicio desde el ${date}.`]
						: []),
					...joinings.map((j) => j.message)
				].join(' ')
			: leftBehind.length > 0
				? `${names(leftBehind)} se queda sin toros: deja de estar en servicio desde el ${date}.`
				: `El servicio sigue sin cortes en ${moves[0]?.to?.name ?? 'el potrero nuevo'}.`
		: `Los toros se quedan en ${from}: ${names(moving.map((m) => m.batch))} deja de estar en servicio desde el ${date}.`;
	// Every served batch leaves and the bulls stay: those orders end their service that day.
	const ending = go ? [] : services.filter((s) => s.bullsGoByDefault);

	return (
		<Stack sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<FormControlLabel
				control={
					<Checkbox
						size="small"
						checked={go}
						onChange={(e) => onChange(e.target.checked)}
					/>
				}
				label={
					<Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
						{'Los toros de '}
						<OrderCodes services={services} />
						{` van con ${moving.length > 1 ? 'los lotes' : 'el lote'}`}
					</Typography>
				}
			/>
			{ending.length === 0 && (
				<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', pl: 4 }}>{consequence}</Typography>
			)}
			{ending.map((s) => (
				<Alert
					key={s.orderId}
					severity="warning"
					sx={{ fontSize: '0.8rem', py: 0.5, mt: 1 }}
				>
					{`${s.code} termina su servicio el ${date}: ${names(s.servedBatches)} se va y los toros quedan solos en ${from}. `}
					{'Pasa al tacto con lo que estuvo expuesto. Los toros siguen ahí, en su Torada, hasta que registres el retiro o una orden nueva los tome. Al confirmar el movimiento lo aceptás.'}
				</Alert>
			))}
			{go &&
				joinings
					.flatMap((j) => j.heiferWarnings)
					.map((w) => (
						<Alert
							key={w}
							severity="warning"
							sx={{ fontSize: '0.8rem', py: 0.5, mt: 1 }}
						>
							{w}
						</Alert>
					))}
		</Stack>
	);
}
