import { expect, it } from 'vitest';
import type { PlaceGroup } from '@/core/service-orders/domain/entities/ServicePlace';
import { mayStayInPaddock, setAsideCategories, setAsideSubtitle } from './setAside';

const group = (kind: PlaceGroup['kind'], options: PlaceGroup['options'], categories: [number, number | null][]) =>
	({
		kind,
		options,
		caravans: categories.map(([category_id, subcategory_id], id) => ({
			id,
			tag: `A-${id}`,
			category_id,
			subcategory_id
		}))
	}) as PlaceGroup;

it('looks for a batch that takes every category of the males set aside', () => {
	const males = group(
		'MALES_IN_SERVED',
		['SET_ASIDE', 'ACCEPT'],
		[
			[4, null],
			[4, null],
			[5, 9]
		]
	);

	expect(setAsideCategories(males)).toEqual([
		{ categoryId: 4, subcategoryId: null, sex: 'M' },
		{ categoryId: 5, subcategoryId: 9, sex: 'M' }
	]);
	expect(setAsideSubtitle(males)).toBe('3 machos que no van al servicio');
});

it('lets only the males that serve nobody go to a batch of the same paddock', () => {
	expect(mayStayInPaddock(group('MALES_IN_SERVED', ['SET_ASIDE', 'ACCEPT'], [[4, null]]))).toBe(true);
	expect(mayStayInPaddock(group('MALES_IN_SERVED', ['SET_ASIDE'], [[6, null]]))).toBe(false);
	expect(mayStayInPaddock(group('UNFIT_IN_SERVED', ['SET_ASIDE', 'ACCEPT'], [[1, null]]))).toBe(false);
});

it('speaks of the heifer calves as females', () => {
	const calf = group('UNFIT_IN_SERVED', ['SET_ASIDE', 'ACCEPT'], [[1, null]]);

	expect(setAsideCategories(calf)).toEqual([{ categoryId: 1, subcategoryId: null, sex: 'H' }]);
	expect(setAsideSubtitle(calf)).toBe('1 hembra que no va al servicio');
});
