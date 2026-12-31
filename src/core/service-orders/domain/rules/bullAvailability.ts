import type { BullFreeFrom, BusyBull } from '../entities/ServiceBull';
import { formatShortDay } from './orderSheetDates';

/**
 * The bulls no order can take: the ones serving today and, for a start with a past date, the ones
 * that were in another service or batch on that day. The server refuses them for the same reasons.
 */
export function busyBullsOn(bulls: BusyBull[], freeFrom: BullFreeFrom[], day?: string): Map<number, BusyBull> {
	const busy = new Map(bulls.map((bull) => [bull.caravan_id, bull]));

	if (!day) return busy;

	freeFrom.forEach((free) => {
		if (free.day !== null && free.day <= day) return;

		const today = busy.get(free.caravan_id);
		busy.set(free.caravan_id, {
			...(today ?? { caravan_id: free.caravan_id, identification: free.identification, order_id: 0 }),
			order_code: free.order_code ?? '',
			left_alone: false,
			free_from: { day: free.day, inOrder: free.order_code !== null }
		});
	});

	return busy;
}

/** Why the bull cannot be taken, for the chip and the notice: where he is or was, and from when he can. */
export function busyBullReason(busy: BusyBull): string {
	const { free_from: free, order_code: code } = busy;

	if (!free) return `Está sirviendo en ${code}. Retiralo de esa orden (o cerrala) para usarlo en otra.`;

	if (free.day === null) return `Sigue en la orden ${code}. Retiralo de esa orden para usarlo en otra.`;

	const day = formatShortDay(free.day);

	return free.inOrder
		? `Estuvo en ${code} hasta el ${day}. Puede entrar a otro servicio desde ese día.`
		: `Cambió de lote el ${day}. Puede entrar a un servicio desde ese día.`;
}

/** The first of the chosen bulls that cannot be taken; null when all can. */
export function busyBullProblem(bullIds: number[], busyBulls: Map<number, BusyBull> | undefined): string | null {
	const busy = bullIds.map((id) => busyBulls?.get(id)).find((bull) => bull && !bull.left_alone);

	return busy ? `El toro ${busy.identification} no puede entrar en esa fecha. ${busyBullReason(busy)}` : null;
}
