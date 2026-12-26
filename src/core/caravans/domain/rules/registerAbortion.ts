import type { Caravan, RegisterAbortionRequest } from '../entities/Caravan';
import type { CaravanSummary } from '../entities/CaravanSummary';

export interface AbortionForm {
	abortedOn: string;
	notes: string;
	/** "Pasa a vaca", asked only for a heifer. */
	becomesCow: boolean;
	months: string;
}

export const isHeifer = (caravan: Pick<CaravanSummary, 'category' | 'category_name'>): boolean =>
	caravan.category?.toUpperCase() === 'VAQUILLONA' ||
	Boolean(caravan.category_name?.toUpperCase().includes('VAQUILLONA'));

/** The months come from her due date: they are asked only when her pregnancy has none. */
export const asksPregnancyMonths = (detail: Caravan | null | undefined): boolean =>
	detail != null && !detail.active_gestation?.estimated_due_date;

export const abortionProblem = (form: AbortionForm): string | null =>
	form.abortedOn ? null : 'La fecha de aborto es obligatoria.';

export const buildAbortionPayload = (
	form: AbortionForm,
	asked: { cow: boolean; months: boolean }
): RegisterAbortionRequest => ({
	aborted_on: form.abortedOn,
	notes: form.notes.trim() || null,
	becomes_cow: asked.cow ? form.becomesCow : false,
	gestation_months: asked.months && form.months !== '' ? Number(form.months) : null
});
