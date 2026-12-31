import { Box, Chip, Stack, Typography } from '@mui/material';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServiceOrderPlace } from '@/features/gestation/hooks/useServiceIncidents';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';
import ServiceOrderIncidentsPanel from '../diagnosis-summary/ServiceOrderIncidentsPanel';
import LooseBullsList from './LooseBullsList';
import ServedBatchList from './ServedBatchList';

const sectionTitleSx = { color: 'text.secondary', fontWeight: 600 } as const;

/**
 * Where the service is and with whom (P17, P18): the batches the bulls serve with their dates, the
 * paddocks the service went through (with who moved it) and the incidents of the order.
 */
export default function ServiceOrderPlaceSection({ order }: { order: ServiceOrder | null }) {
	const { data } = useServiceOrderPlace(order?.id);
	const isNatural = order?.service_method !== 'AI';
	const batches = order?.batches ?? [];
	const locations = data?.locations ?? [];
	const chosen = batches.filter((b) => b.entry_kind !== 'UNPLANNED');
	const serving = chosen.filter((b) => b.served_until === null);

	if (!order) return null;

	return (
		<Stack
			spacing={2}
			sx={{ mb: 2.5 }}
		>
			{isNatural && (
				<>
					<ServedBatchList
						title="Lotes en servicio"
						batches={serving}
					/>
					<ServedBatchList
						title={serving.length > 0 ? 'Ya salieron del servicio' : 'Lotes que estuvieron en servicio'}
						batches={chosen.filter((b) => b.served_until !== null)}
					/>
					<ServedBatchList
						title="Exposición no planificada"
						batches={batches.filter((b) => b.entry_kind === 'UNPLANNED')}
					/>
				</>
			)}

			{isNatural && <LooseBullsList bulls={data?.loose_bulls ?? []} />}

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
									sx={{ fontWeight: 600 }}
								>
									{l.place}
									{l.left_on === null && (
										<Chip
											label="Hoy"
											size="small"
											color="primary"
											sx={{ ml: 1, height: 20, fontSize: 'min' }}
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
