import type { WeaningRowProblem } from '../entities/WeaningOrder';
import type { RefusedCalf } from '../errors/WeaningErrors';

/**
 * The problems of a refused weaning, calf by calf, keyed by the tag. The tag the grid already shows
 * is dropped from the front of each message ("'DST-T-06': el lote…" → "El lote…").
 */
export const problemsByTag = (calves: RefusedCalf[]): Record<string, WeaningRowProblem[]> => {
	const byTag: Record<string, WeaningRowProblem[]> = {};

	calves.forEach(({ tag, problems }) => {
		const prefix = new RegExp(`^'?${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'?:\\s*`, 'i');

		byTag[tag] = [
			...(byTag[tag] ?? []),
			...problems.map(({ code, message }) => {
				const text = message.replace(prefix, '');

				return { code, message: text.charAt(0).toUpperCase() + text.slice(1) };
			})
		];
	});

	return byTag;
};
