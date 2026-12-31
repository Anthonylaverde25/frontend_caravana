import type { PaddockOccupancy } from '../entities/PaddockOccupancy';

/**
 * Whose bulls are in a paddock today, for whoever is about to send a batch there: «con toros
 * (SO-2026-010)», or that they were left alone when their service ended. Null when there are none.
 */
export function bullsInPaddockLabel({
	service,
	bullsServingHere
}: Pick<PaddockOccupancy, 'service' | 'bullsServingHere'>): string | null {
	const orders = service ? [service, ...service.together] : [];
	const serving = orders.filter((order) => order.endedOn === null).map((order) => order.code);
	bullsServingHere.forEach(({ code }) => {
		if (!orders.some((order) => order.code === code) && !serving.includes(code)) serving.push(code);
	});

	if (serving.length > 0) return `con toros (${serving.join(', ')})`;

	return orders.length > 0 ? 'con toros solos, sin servicio' : null;
}
