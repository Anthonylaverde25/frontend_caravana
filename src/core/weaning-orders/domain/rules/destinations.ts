import type { DestinationDraft, WeaningDeclaration } from '../entities/WeaningDeclaration';
import type { WeaningDestinationMode } from '../entities/WeaningOrder';

let destinationSequence = 0;

/** A destination still to be declared, with a key of its own. */
export const newDestination = (): DestinationDraft => {
	destinationSequence += 1;

	return {
		key: `d${Date.now()}-${destinationSequence}`,
		kind: 'existing',
		batchId: null,
		name: '',
		isConfined: null
	};
};

export const destinationIsDeclared = (d: DestinationDraft): boolean =>
	d.kind === 'stay' ? true : d.kind === 'existing' ? d.batchId != null : d.name.trim() !== '';

/** The destinations that count: with one batch for all, only the first. */
export const activeDestinations = ({
	destinationMode,
	destinations
}: Pick<WeaningDeclaration, 'destinationMode' | 'destinations'>): DestinationDraft[] =>
	destinationMode === 'single' ? destinations.slice(0, 1) : destinations;

/** Where the calves go, as one comparable line: what changed between the plan and the screen. */
export const destinationSignature = (mode: WeaningDestinationMode, destinations: DestinationDraft[]): string =>
	`${mode}|${destinations
		.map((d) =>
			d.kind === 'stay' ? 'stay' : d.kind === 'existing' ? `b${d.batchId}` : `n:${d.name.trim().toLowerCase()}`
		)
		.sort()
		.join(',')}`;
