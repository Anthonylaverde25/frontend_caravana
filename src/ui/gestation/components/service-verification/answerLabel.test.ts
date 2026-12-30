import { expect, it } from 'vitest';
import type { PlaceGroup } from '@/core/service-orders/domain/entities/ServicePlace';
import { answerLabel, asksOnlyBreeding } from './answerLabel';

const labels = (options: PlaceGroup['options'], kind: PlaceGroup['kind'] = 'HEIFERS'): string[] => {
	const group = { kind, options } as PlaceGroup;
	return options.map((option) => answerLabel(option, group.kind, false, asksOnlyBreeding(group)));
};

it('asks what heifers with another destination are for, with Cría among the answers', () => {
	expect(labels(['TO_REPLACEMENT', 'TO_BREEDING', 'DECIDE_LATER'])).toEqual([
		'Reposición: quedan como futuras madres',
		'Cría: todo el lote pasa a Cría',
		'Por ahora siguen igual: lo decido después del tacto'
	]);
});

it('asks replacement heifers only whether the batch is Cría now', () => {
	expect(labels(['TO_BREEDING', 'DECIDE_LATER'])).toEqual([
		'Sí: todo el lote pasa a Cría',
		'Todavía no: lo decido al cerrar el tacto'
	]);
});

it('asks about the males that do not go to the service, and only offers what they can do', () => {
	expect(labels(['SET_ASIDE', 'ACCEPT'], 'MALES_IN_SERVED')).toEqual(['Los aparto a otro lote', 'Siguen en el lote']);
	expect(labels(['SET_ASIDE', 'ACCEPT'], 'UNFIT_IN_SERVED')).toEqual([
		'Las aparto a otro lote',
		'Quedan con los toros igual'
	]);
});

it('speaks of one animal in the singular', () => {
	expect(answerLabel('SET_ASIDE', 'MALES_IN_SERVED', false, false, true)).toBe('Lo aparto a otro lote');
	expect(answerLabel('SET_ASIDE', 'UNFIT_IN_SERVED', false, false, true)).toBe('La aparto a otro lote');
	expect(answerLabel('ACCEPT', 'UNFIT_IN_SERVED', false, false, true)).toBe('Queda con los toros igual');
});

it('says that an Invernada batch passes whole with every answer', () => {
	expect(labels(['TO_REPLACEMENT', 'TO_BREEDING', 'DECIDE_LATER'], 'FATTENING')).toEqual([
		'Reposición: todo el lote pasa a Recría, con las vaquillonas como futuras madres',
		'Cría: todo el lote pasa a Cría',
		'Lo decido después del tacto: todo el lote pasa a Recría y nadie cambia de categoría'
	]);
});
