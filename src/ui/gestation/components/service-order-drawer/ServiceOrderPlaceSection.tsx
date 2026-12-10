import { Box, Chip, Stack, Typography } from '@mui/material';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServiceOrderPlace } from '@/features/gestation/hooks/useServiceIncidents';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';
import ServiceOrderIncidentsPanel from '../diagnosis-summary/ServiceOrderIncidentsPanel';

const sectionTitleSx = { color: 'text.secondary', fontWeight: 700, letterSpacing: 1 } as const;

/**
 * Where the service is and with whom (P17, P18): the batches the bulls serve with their dates, the
 * paddocks the service went through (with who moved it) and the incidents of the order.
 */
export default function ServiceOrderPlaceSection({ order }: { order: ServiceOrder | null }) {
	const { data } = useServiceOrderPlace(order?.id);
	const isNatural = order?.service_method !== 'AI';
	const batches = order?.batches ?? [];
	const locations = data?.locations ?? [];

	if (!order) return null;

	return (
		<Stack
			spacing={2}
			sx={{ mb: 2.5 }}
		>
			{isNatural && batches.length > 0 && (
				<Box>
					<Typography
						variant="overline"
						sx={sectionTitleSx}
					>
						Lotes servidos
					</Typography>
					<Stack
						spacing={0.75}
						sx={{ mt: 0.5 }}
					>
						{batches.map((b) => (
							<Stack
								key={b.batch_id}
								direction="row"
								alignItems="center"
								justifyContent="space-between"
								spacing={1}
							>
								<Typography
									variant="body2"
									sx={{ fontWeight: 700 }}
								>
									{b.batch_name ?? `Lote #${b.batch_id}`}
									{b.joined_after_start && (
										<Chip
											label="Se sumó después"
											size="small"
											color="warning"
											variant="outlined"
											sx={{ ml: 1, height: 18, fontSize: '0.62rem' }}
										/>
									)}
								</Typography>
								<Typography
									variant="caption"
									sx={{ color: 'text.secondary', flexShrink: 0 }}
								>
									{b.served_from ? `desde ${formatDay(b.served_from)}` : 'sin iniciar'}
									{b.served_until ? ` hasta ${formatDay(b.served_until)}` : ''}
								</Typography>
							</Stack>
						))}
					</Stack>
				</Box>
			)}

			{isNatural && locations.length > 0 && (
				<Box>
					<Typography
						variant="overline"
						sx={sectionTitleSx}
					>
						Dónde estuvo el servicio
					</Typography>
					<Stack
						spacing={1}
						sx={{ mt: 0.5, pl: 1.5, borderLeft: 2, borderColor: 'divider' }}
					>
						{locations.map((l) => (
							<Box key={l.id}>
								<Typography
									variant="body2"
									sx={{ fontWeight: 700 }}
								>
									{l.place}
									{l.left_on === null && (
										<Chip
											label="Hoy"
											size="small"
											color="primary"
											sx={{ ml: 1, height: 18, fontSize: '0.62rem' }}
										/>
									)}
								</Typography>
								<Typography
									variant="caption"
									sx={{ color: 'text.secondary', display: 'block' }}
								>
									{formatDay(l.entered_on)}
									{l.left_on ? ` → ${formatDay(l.left_on)}` : ' → hoy'} · {l.source_label}
									{l.moved_by ? ` · ${l.moved_by}` : ''}
								</Typography>
							</Box>
						))}
					</Stack>
				</Box>
			)}

			{data && (
				<ServiceOrderIncidentsPanel
					orderId={order.id}
					incidents={data.incidents}
				/>
			)}
		</Stack>
	);
}
