import type { PostpartumRestFemale } from '@/features/gestation/hooks/usePostpartumRest';

const short = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

const days = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;

const DAY_MS = 86_400_000;

/** The rest recommended after calving, as the API applied it (fit from = calving + rest). */
const restDaysOf = (female: PostpartumRestFemale) =>
	Math.round((Date.parse(female.fit_from) - Date.parse(female.last_calving_date)) / DAY_MS);

/** Days of rest still missing when the service starts. */
export const missingRestDays = (female: PostpartumRestFemale) => restDaysOf(female) - female.days_since_calving;

/** The tooltip of a flagged female's row: the rest she has, the rest she lacks and when she completes it. */
export function postpartumRestLine(female: PostpartumRestFemale): string {
	const rest = restDaysOf(female);
	const has =
		female.days_since_calving > 0
			? `Entra con ${days(female.days_since_calving)} de parida`
			: `Parió el ${short(female.last_calving_date)}`;
	const lacks = `le faltan ${days(missingRestDays(female))} de los ${rest} de descanso (los cumple el ${short(female.fit_from)})`;

	return female.status === 'NOT_FIT_IN_SERVICE'
		? `${has}: ${lacks}, y el servicio termina antes.`
		: `${has}: ${lacks}.`;
}

export const notFitInService = (female: PostpartumRestFemale) => female.status === 'NOT_FIT_IN_SERVICE';
