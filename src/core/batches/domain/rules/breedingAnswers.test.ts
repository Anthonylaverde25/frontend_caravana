import { describe, expect, it } from 'vitest';
import type { BreedingQuestion } from '../breedingStep';
import { wholeBatchHelp } from './breedingAnswers';

const help = (not_pregnant: number, castrated_males: number) =>
	wholeBatchHelp({ not_pregnant, castrated_males } as BreedingQuestion);

describe('wholeBatchHelp', () => {
	it('tells who else becomes Cría with the whole batch', () => {
		expect(help(0, 0)).toBe('Nadie cambia de lote ni de potrero.');
		expect(help(1, 1)).toBe(
			'Nadie cambia de lote ni de potrero. La que no está preñada también pasa. También pasa 1 macho castrado.'
		);
		expect(help(3, 2)).toBe(
			'Nadie cambia de lote ni de potrero. Las 3 que no están preñadas también pasan. También pasan 2 machos castrados.'
		);
	});
});
