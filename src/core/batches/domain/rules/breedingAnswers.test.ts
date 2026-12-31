import { describe, expect, it } from 'vitest';
import type { BreedingFemale, BreedingQuestion, BreedingTarget } from '../breedingStep';
import { calvesAtFootText, targetNotice, wholeBatchHelp } from './breedingAnswers';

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

describe('calvesAtFootText', () => {
	const text = (...calves: number[]) => calvesAtFootText(calves.map((n) => ({ calves_at_foot: n }) as BreedingFemale));

	it('tells the calves that go with their mothers', () => {
		expect(text(0, 0)).toBeNull();
		expect(text(1)).toBe('La cría al pie va con ella.');
		expect(text(1, 0, 0)).toBe('También va 1 cría al pie, con su madre.');
		expect(text(1, 1, 0)).toBe('Las 2 crías al pie van con sus madres.');
	});
});

describe('targetNotice', () => {
	const target: BreedingTarget = { id: 1, name: 'Vacas 1', paddock_name: 'Norte', same_paddock: true, service_code: null };

	it('says nothing when they stay in the paddock and there are no bulls', () => {
		expect(targetNotice(undefined, 2)).toBeUndefined();
		expect(targetNotice(target, 2)).toBeUndefined();
	});

	it('tells the bulls of the batch and the paddock they go to', () => {
		expect(targetNotice({ ...target, same_paddock: false, service_code: 'SO-1' }, 2)).toBe(
			'Vacas 1 está en servicio (SO-1): quedan con los toros, sin entrar al servicio. Las 2 van a figurar en el potrero Norte.'
		);
		expect(targetNotice({ ...target, service_code: 'SO-1' }, 1)).toBe(
			'Vacas 1 está en servicio (SO-1): queda con los toros, sin entrar al servicio.'
		);
	});
});
