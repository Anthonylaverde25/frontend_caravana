/* Characterization of the caravan grid of a reception: pasted lists, bulk values and blank rows. */
import { beforeEach, expect, it, vi } from 'vitest';

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});

import { render, unmount } from '@/utils/testing/hookHarness';
import { useReceptionRows } from './useReceptionRows';

const draw = (asksSex = true) => render(() => useReceptionRows({ asksSex }));
const write = (tags: string, at = 0, asksSex = true) =>
	draw(asksSex).updateRow(draw(asksSex).rows[at].key, { caravana: tags });
const tags = () => draw().rows.map((row) => row.caravana);

beforeEach(unmount);

it('spreads a pasted list over the rows, once each, keeping one blank at the end', () => {
	write('x1');
	write('a1, a2;A1\tx1\nb1 M', 1);
	write('c1 c2', 3);

	expect(tags()).toEqual(['x1', 'a1', 'a2', 'c1', 'c2', '']);
	expect(draw().counts).toMatchObject({ total: 5, male: 1, blankSex: 4 });
});

it('fills the blank rows below before adding new ones', () => {
	draw().ensureRows(3);
	const keys = draw().rows.map((row) => row.key);
	draw().updateRow(keys[1], { weight: '100' });
	write('a1 a2 a3 a4');

	expect(tags()).toEqual(['a1', '', 'a2', 'a3', 'a4', '']);
	expect(
		draw()
			.rows.slice(0, 4)
			.map((row) => row.key)
	).toEqual(keys);
	expect(draw().counts.untagged).toBe(1);
});

it('takes the sex of a tag, or keeps it apart when the order fixes it', () => {
	write('a1 macho');
	expect(draw().rows[0]).toMatchObject({ caravana: 'a1', sex: 'M', said_sex: '' });

	unmount();
	write('a1 h', 0, false);
	expect(draw(false).rows[0]).toMatchObject({ caravana: 'a1', sex: '', said_sex: 'H' });
	expect(draw(false).animals()[0].sex).toBe('H');

	write('a2', 0, false);
	expect(draw(false).rows[0]).toMatchObject({ caravana: 'a2', said_sex: '' });
});

it('assigns only over what is blank', () => {
	write('a1 M\na2\na3');
	draw().assignBlank('sex', 'H', (row) => row.caravana !== 'a3');

	expect(draw().rows.map((row) => row.sex)).toEqual(['M', 'H', '', '']);
});

it('adds the caravans of the TRI once, and lays out or drops blank rows', () => {
	write('a1');
	expect(draw().appendTags(['A1', ' b1 ', 'b1', '', 'c1'])).toBe(2);
	expect(tags()).toEqual(['a1', 'B1', 'C1', '']);

	draw().ensureRows(5);
	expect(tags()).toHaveLength(6);
	draw().ensureRows(1);
	expect(tags()).toEqual(['a1', 'B1', 'C1']);
});

it('a row edited forgets what the server said of it', () => {
	write('a1 a2');
	const error = (row: number, field: string) => ({ row, field, code: 'X', message: 'no' });
	draw().setRowErrors([error(0, 'weight'), error(1, 'sex')]);
	draw().updateRow(draw().rows[0].key, { weight: '1' });
	expect(draw().rowErrors).toEqual([error(1, 'sex')]);

	draw().assignBlank('sex', 'M');
	expect(draw().rowErrors).toEqual([]);
});
