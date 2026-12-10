import { Chip } from '@mui/material';
import { useNavigate } from 'react-router';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { formatDate } from '../../utils/herdFormat';

/**
 * Where a bull serves while he stays in his Torada (P19): «Sirve en Potrero Sur», opening the order.
 * The order code is already under the tag; this says the place.
 */
export default function BullInServiceChip({ bull }: { bull: BusyBull }) {
	const navigate = useNavigate();
	const place = bull.has_location ? (bull.paddock_name ?? 'lugar sin registrar') : 'sin iniciar';
	const since = bull.since ? ` · desde ${formatDate(bull.since)}` : '';

	return (
		<Chip
			label={bull.has_location ? `Sirve en ${place}` : 'Servicio sin iniciar'}
			size="small"
			color="info"
			variant="outlined"
			clickable
			title={`${bull.order_code}${since}. Abrir la orden.`}
			onClick={() => navigate(`/gestation/services/conventional?orderId=${bull.order_id}`)}
			sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
		/>
	);
}
