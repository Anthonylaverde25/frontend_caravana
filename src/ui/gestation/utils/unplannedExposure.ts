import type { UnplannedExposureSummary } from '@/core/service-orders/domain/entities/Closing';
import type { ServiceOrderDiagnosisSummary } from '@/features/gestation/hooks/useServiceOrders';

/** «Exposición no planificada: 0 preñadas de 5»: told beside the rate of the order, never inside it. */
export function unplannedExposureText(unplanned: UnplannedExposureSummary | null | undefined): string | null {
	if (!unplanned) return null;

	const pending = unplanned.pending > 0 ? ` · ${unplanned.pending} sin tactar` : '';
	return `Exposición no planificada: ${unplanned.pregnant} preñadas de ${unplanned.total}${pending}`;
}

/** Pregnant and empty the rate is made of: the females that entered the service by decision. */
export const ratedPregnant = (summary: ServiceOrderDiagnosisSummary | null | undefined): number =>
	summary?.rated_pregnant ?? 0;
export const ratedEmpty = (summary: ServiceOrderDiagnosisSummary | null | undefined): number => summary?.rated_empty ?? 0;

/** Without a verdict here: nobody has one, or it counts in another order she was also in. */
export function notDiagnosedTexts(notDiagnosed: number, inOtherOrder: number): string[] {
	const without = notDiagnosed - inOtherOrder;
	return [
		...(without > 0 ? [`${without} sin diagnóstico`] : []),
		...(inOtherOrder > 0 ? [`${inOtherOrder} ${inOtherOrder === 1 ? 'cuenta' : 'cuentan'} en otra orden`] : [])
	];
}
