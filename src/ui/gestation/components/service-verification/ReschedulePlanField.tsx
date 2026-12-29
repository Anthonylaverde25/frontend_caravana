import { TextField } from '@mui/material';
import type { PlaceGroup } from '@/core/service-orders/domain/entities/ServicePlace';
import { formatDate, todayIso } from '@/core/paddocks/domain/rules/paddockRules';

interface ReschedulePlanFieldProps {
	plan: PlaceGroup['plan'];
	value: string;
	onChange: (date: string) => void;
}

const DAY_MS = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** The withdrawal moves the same days as the start: the service keeps its length. */
export function shiftedWithdrawal(plan: PlaceGroup['plan'], start: string): string | null {
	if (!plan?.end_date || !start) return null;

	const days = Math.round((utc(start) - utc(plan.start_date)) / DAY_MS);
	return new Date(utc(plan.end_date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The new day of a planned service, with both dates in sight before confirming. */
export default function ReschedulePlanField({ plan, value, onChange }: ReschedulePlanFieldProps) {
	const withdrawal = shiftedWithdrawal(plan, value);
	const planned = plan ? `Hoy está para el ${formatDate(plan.start_date)}.` : '';

	return (
		<TextField
			type="date"
			label="Para qué día queda"
			variant="filled"
			size="small"
			fullWidth
			value={value}
			onChange={(e) => onChange(e.target.value)}
			InputProps={{ sx: { bgcolor: 'action.hover' } }}
			inputProps={{ min: todayIso() }}
			InputLabelProps={{ shrink: true }}
			helperText={withdrawal ? `${planned} El retiro previsto pasa al ${formatDate(withdrawal)}.` : planned}
		/>
	);
}
