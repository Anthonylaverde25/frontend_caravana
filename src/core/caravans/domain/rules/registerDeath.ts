import type { RegisterDeathPayload } from '../entities/Death';
import { type EventRefusal, refusedAnimals, type RefusedAnimals } from './refusedAnimals';

/** An animal of the load: its id and how it is named ("#4521", "Cría de 4521 ♀"). */
export interface DyingAnimal {
	id: number;
	label: string;
}

export interface RegisterDeathForm {
	deathDate: string;
	causeId: number | '';
	observations: string;
	deathBatchId: number | '';
}

export const today = (): string => new Date().toISOString().slice(0, 10);

export const emptyDeathForm = (): RegisterDeathForm => ({
	deathDate: today(),
	causeId: '',
	observations: '',
	deathBatchId: ''
});

/** What still blocks sending the load, said in plain words before the server checks each animal. */
export function deathFormProblem(form: RegisterDeathForm, needsBatch: boolean): string | null {
	if (!form.deathDate) return 'Indicá la fecha de la muerte.';

	if (form.deathDate > today()) return 'La fecha de la muerte no puede ser futura.';

	if (form.causeId === '') return 'Elegí la causa de la muerte.';

	if (needsBatch && form.deathBatchId === '') return 'Elegí a qué Lote de Muertes va.';

	return null;
}

export function buildDeathPayload(animals: DyingAnimal[], form: RegisterDeathForm): RegisterDeathPayload {
	return {
		caravan_ids: animals.map((a) => a.id),
		death_date: form.deathDate,
		death_cause_id: Number(form.causeId),
		observations: form.observations.trim() || null,
		death_batch_id: form.deathBatchId === '' ? null : Number(form.deathBatchId)
	};
}

/** What the server objected to: on each animal of the list, and what is said above it. */
export function deathRefusal(refusal: EventRefusal, sent: RegisterDeathPayload): RefusedAnimals {
	const { byAnimal, general } = refusedAnimals(
		refusal.fieldErrors,
		/^caravan_ids\.(\d+)$/,
		(index) => sent.caravan_ids[index]
	);

	return {
		byAnimal,
		general: general.length > 0 ? general : [refusal.reason ?? 'No se pudo registrar la muerte.']
	};
}
