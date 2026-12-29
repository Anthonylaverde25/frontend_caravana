import type { StandingBreedingStep } from '@/core/batches/domain/breedingStep';
import { formatDate } from '../../utils/herdFormat';

/** «12 pasaron de Vaquillonas a Vientres · 17/12/2026». */
export function standingStepLabel(step: StandingBreedingStep): string {
	const day = formatDate(step.stepped_on);

	if (step.kind === 'WHOLE_BATCH') return `${step.target_batch_name} pasó entero a ${step.to_activity_name} · ${day}`;

	const passed = step.animals === 1 ? '1 pasó' : `${step.animals} pasaron`;
	return `${passed} de ${step.source_batch_name} a ${step.target_batch_name} · ${day}`;
}
