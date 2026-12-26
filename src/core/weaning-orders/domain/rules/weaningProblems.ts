import type { WeaningDeclaration, WeaningFormMode } from '../entities/WeaningDeclaration';
import { activeDestinations, destinationIsDeclared } from './destinations';

export const calvesProblems = (calfIds: number[]): string[] =>
	calfIds.length === 0 ? ['Elegí al menos una cría.'] : [];

/** An order may be for any day; a weaning that already happened cannot be in the future. */
export const dateProblems = (weaningDate: string, mode: WeaningFormMode, today: string): string[] => {
	if (!weaningDate) return ['Indicá la fecha del destete.'];

	return mode === 'register' && weaningDate > today ? ['La fecha de un destete registrado no puede ser futura.'] : [];
};

/** What stops the weaning from being sent, in plain words; empty when it can go. */
export const weaningProblems = (declaration: WeaningDeclaration, mode: WeaningFormMode, today: string): string[] => {
	const { calfIds, calves, header, destinationMode, categoryMode } = declaration;
	const destinations = activeDestinations(declaration);
	const problems = [...calvesProblems(calfIds), ...dateProblems(header.weaningDate, mode, today)];

	if (destinations.some((d) => !destinationIsDeclared(d)))
		problems.push('Completá cada lote de destete: uno existente o el nombre de uno nuevo.');

	if (mode === 'register') {
		if (destinations.some((d) => d.kind === 'new' && d.isConfined === null))
			problems.push('Indicá si cada lote de destete nuevo es a corral o a pastura.');

		if (destinationMode === 'per_animal' && calfIds.some((id) => !calves[id]?.destinationKey))
			problems.push('En un destete registrado cada cría dice a qué lote fue.');
	}

	if (categoryMode === 'DECLARED' && !calfIds.some((id) => calves[id]?.category))
		problems.push('La categoría cambia: asigná la C/S nueva al menos a una cría, o elegí "No cambia".');

	return problems;
};
