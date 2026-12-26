import type { BirthOrder, EmitBirthOrderPayload } from '../entities/BirthOrder';
import type { BirthOrderHeader, BirthOrderStart } from '../entities/BirthOrderStart';

/** What an order still lacks to be confirmed, in plain words. */
export const startProblems = (motherIds: number[], { periodStart, periodEnd }: BirthOrderHeader): string[] => {
	const problems: string[] = [];

	if (motherIds.length === 0) problems.push('Elegí al menos un vientre preñado.');

	if (periodStart && periodEnd && periodEnd < periodStart) problems.push('El período termina antes de empezar.');

	return problems;
};

export const startFromDraft = (order: BirthOrder): BirthOrderStart => ({
	orderId: order.id,
	orderCode: order.code,
	motherIds: order.animals.map((a) => a.caravan_id),
	header: {
		periodStart: order.period_start ?? '',
		periodEnd: order.period_end ?? '',
		employeeId: order.assignee?.id ?? null,
		responsable: order.assignee?.name ?? order.responsable ?? '',
		observations: order.observations ?? ''
	}
});

export const toOrderPayload = ({ header, motherIds }: BirthOrderStart, issue: boolean): EmitBirthOrderPayload => ({
	period_start: header.periodStart || null,
	period_end: header.periodEnd || null,
	employee_id: header.employeeId,
	// The free text only counts while no member of the staff is chosen.
	responsable: header.employeeId === null ? header.responsable.trim() || null : null,
	observations: header.observations.trim() || null,
	animals: motherIds.map((id) => ({ caravan_id: id })),
	issue
});
