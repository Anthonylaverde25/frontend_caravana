import { Box, Stack, Typography } from '@mui/material';
import type {
	OrderSheetMode,
	SelectedBatchState,
	ServiceMethodType
} from '@/core/service-orders/domain/entities/OrderSheet';
import { formatShortDay, isFutureDay } from '@/core/service-orders/domain/rules/orderSheetDates';
import { Consequence } from '@/ui/weaning-orders/components/confirm/WeaningOrderConfirmSummary';
import type { OrderSheetDetails } from '../useOrderSheetDetails';
import type { LotPlaceSummary } from '../useLotPlaces';

export interface ServiceOrderConsequencesProps {
	mode: OrderSheetMode;
	type: ServiceMethodType;
	lots: SelectedBatchState[];
	details: OrderSheetDetails;
	/** Where each batch's bulls go out and what the place review decided (M5). */
	placeSummaries?: LotPlaceSummary[];
	/** Where each batch writes what its answers change. */
	outcomeSlotRef?: (element: HTMLElement | null) => void;
}

/** «Qué va a pasar»: the only box that tells it, with what the order does and what the answers change. */
export default function ServiceOrderConsequences({
	mode,
	type,
	lots,
	details,
	placeSummaries = [],
	outcomeSlotRef
}: ServiceOrderConsequencesProps) {
	const registering = mode === 'register';
	const isAi = type === 'AI';
	const planned = !registering && isFutureDay(details.startDate);

	return (
		<Box sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontWeight: 600, display: 'block', mb: 1 }}
			>
				Qué va a pasar
			</Typography>
			<Stack spacing={0.75}>
				{registering && (
					<Consequence icon="heroicons-outline:check-badge">
						{lots.length === 1
							? 'Se registra 1 orden ya terminada'
							: `Se registran ${lots.length} órdenes ya terminadas`}
						, del {formatShortDay(details.startDate)} al {formatShortDay(details.endDate)}. El tacto se
						carga después en la bandeja.
					</Consequence>
				)}
				{planned && (
					<Consequence icon="heroicons-outline:calendar">
						{lots.length === 1
							? 'Queda 1 orden planificada'
							: `Quedan ${lots.length} órdenes planificadas`}{' '}
						para el {formatShortDay(details.startDate)}. No se mueve ningún animal.
					</Consequence>
				)}
				{!registering && !planned && (
					<Consequence icon="heroicons-outline:play">
						{lots.length === 1 ? 'Empieza 1 servicio' : `Empiezan ${lots.length} servicios`} el{' '}
						{formatShortDay(details.startDate)}.
					</Consequence>
				)}
				{!registering && !planned && !isAi && (
					<Consequence icon="heroicons-outline:arrows-right-left">
						Los toros siguen en su Torada, marcados en servicio, y salen con los vientres.
					</Consequence>
				)}
				{placeSummaries.flatMap((lot) =>
					lot.lines.map((line) => (
						<Consequence
							key={`${lot.batchId}:${line}`}
							icon="heroicons-outline:map-pin"
						>
							{placeSummaries.length > 1 ? `${lot.batchName}: ${line}` : line}
						</Consequence>
					))
				)}
				{!registering && !planned && isAi && lots.length === 1 && (
					<Consequence icon="heroicons-outline:document-text">
						Sigue la carga de las inseminaciones de la orden.
					</Consequence>
				)}
			</Stack>
		</Box>
	);
}
