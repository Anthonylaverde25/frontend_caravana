import { Alert } from '@mui/material';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';

const SHOWN = 4;

/**
 * The bulls of this batch serving elsewhere (P19): they stay in their Torada, marked, so the batch
 * reads «4 toros · 3 en servicio» instead of looking like every bull is here.
 */
export default function BatchBullsInServiceNotice({ bulls }: { bulls: BusyBull[] }) {
	if (bulls.length === 0) return null;

	const listed = bulls
		.slice(0, SHOWN)
		.map(
			(b) =>
				`${b.identification} (${b.has_location ? (b.paddock_name ?? 'lugar sin registrar') : 'sin iniciar'} · ${b.order_code})`
		)
		.join(', ');
	const more = bulls.length > SHOWN ? ` y ${bulls.length - SHOWN} más` : '';

	return (
		<Alert
			severity="info"
			sx={{ mx: 3, mb: 1, fontSize: 'support', py: 0.5 }}
		>
			{bulls.length === 1 ? '1 toro de este lote está' : `${bulls.length} toros de este lote están`} en servicio
			fuera del lote: {listed}
			{more}. Siguen siendo de este lote.
		</Alert>
	);
}
