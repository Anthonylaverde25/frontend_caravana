/** What the counts need of an order: its status, its bulls and the window of each female. */
export interface BalancedOrder {
	status: string;
	kind?: string;
	female_caravan_ids: number[];
	male_caravan_ids: number[];
	all_male_caravan_ids?: number[];
	male_details?: { status: string }[];
	female_exposures?: { exposed_from: string | null; exposed_until: string | null; exposed_batch_id?: number | null }[];
}

/** Still in the service on its last day; the others left before (injured, replaced, sold). */
const STAYED = ['ACTIVE', 'COMPLETED'];

/**
 * Females and bulls of a service. While it runs, the ones together today; once it ended, everybody
 * who was in it: nobody is exposed any more, and that is not «0 vientres».
 */
export function serviceBalance(order: BalancedOrder | null): { females: number; bulls: number } {
	if (!order) return { females: 0, bulls: 0 };

	const exposures = order.female_exposures ?? [];
	const planned = order.status === 'PLANNED';
	const running = order.status === 'APPROVED';
	const served = exposures.filter((e) => e.exposed_from !== null);
	const together = running ? served.filter((e) => e.exposed_until === null) : served;
	// Planned, or cancelled before it started: nobody was exposed, so the ones it was for.
	const noneExposed = planned || exposures.length === 0 || (!running && served.length === 0);

	return {
		females: noneExposed ? order.female_caravan_ids.length : together.length,
		bulls: bullsOf(order, running, !running && served.length > 0)
	};
}

function bullsOf(order: BalancedOrder, running: boolean, served: boolean): number {
	// A registered order was born ended: it tells the bulls that served.
	if (order.kind === 'REGISTERED' && order.all_male_caravan_ids?.length) return order.all_male_caravan_ids.length;

	const bulls = order.male_details ?? [];

	if (bulls.length === 0) return order.male_caravan_ids.length;

	const inIt = bulls.filter((b) => (running ? b.status === 'ACTIVE' : STAYED.includes(b.status))).length;

	// All of them were taken out before the end: they served all the same.
	return inIt === 0 && served ? bulls.length : inIt;
}

/** The batches its females were in, "A + B": a voided order no longer serves any, but they keep it. */
export function exposedBatchNames(
	order: Pick<BalancedOrder, 'female_exposures'> | null,
	batches: { id?: number; name: string }[]
): string {
	const names = new Map(batches.map((batch) => [batch.id, batch.name]));
	const ids = new Set((order?.female_exposures ?? []).map((e) => e.exposed_batch_id));

	return [...ids].flatMap((id) => (id == null ? [] : (names.get(id) ?? []))).join(' + ');
}
