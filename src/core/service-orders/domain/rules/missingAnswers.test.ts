import { expect, it } from 'vitest';
import { joinNames, missingAnswersNotice } from './missingAnswers';

it('one open question is told by its text, several by how many', () => {
	expect(missingAnswersNotice(undefined)).toBeNull();
	expect(missingAnswersNotice({})).toBeNull();
	expect(missingAnswersNotice({ a: '¿Entra?' })).toBe('¿Entra?');
	expect(missingAnswersNotice({ a: '¿Entra?', b: '¿Va?' })).toBe('Quedan 2 preguntas por resolver, marcadas en rojo.');
});

it('joins the names of the batches', () => {
	expect([joinNames([]), joinNames(['A']), joinNames(['A', 'B', 'C'])]).toEqual(['', 'A', 'A, B y C']);
});
