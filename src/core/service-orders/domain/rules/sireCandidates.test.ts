import { describe, expect, it } from 'vitest';
import type { DiagnosisFemale, DiagnosisSireCandidate, OrderBull } from '../entities/Diagnosis';
import { possibleSires, sireCell, stayText } from './sireCandidates';

const bull = (id: number, stays: DiagnosisSireCandidate['stays'], inseminated_on: string[] = []): DiagnosisSireCandidate => ({
	type: 'caravan',
	id,
	semen_sire_id: null,
	identification: `T-0${id}`,
	inseminated_on,
	stays
});
const here = [{ from: '2026-09-01', until: '2026-09-30', order_code: null }];
const elsewhere = [{ from: '2026-08-01', until: '2026-08-04', order_code: 'SO-2026-014' }];
const female = (extra: Partial<DiagnosisFemale>) => ({ reproductive_status: 'UNCHECKED', ...extra }) as DiagnosisFemale;
const SOLE = { id: 1, semen_sire_id: null, identification: 'T-01' };

describe('the «Toro» cell', () => {
	it('names the sire only when nobody else could be', () => {
		expect(sireCell(female({ sire_candidates: [bull(1, here)], sole_sire: SOLE }))).toEqual({ text: 'T-01', isSire: true, opens: false });
	});

	it('counts the candidates when she was with several', () => {
		const cell = sireCell(female({ sire_candidates: [bull(1, here), bull(2, elsewhere), bull(3, elsewhere)], sole_sire: null }));

		expect(cell).toEqual({ text: '3 candidatos · se confirma al nacer', isSire: false, opens: true });
	});

	it('keeps as a candidate the only one she was with when the order had more bulls', () => {
		expect(sireCell(female({ sire_candidates: [bull(1, here)], sole_sire: null })).text).toBe('1 candidato · se confirma al nacer');
	});

	it('does not name the sole bull of a pregnancy loaded without confirming him', () => {
		const loaded = { reproductive_status: 'PREGNANT' as const, sire_candidates: [bull(1, here)], sole_sire: SOLE };

		expect(sireCell(female(loaded)).text).toBe('1 candidato · se confirma al nacer');
		expect(sireCell(female({ ...loaded, confirmed_sire_id: 1 }))).toEqual({ text: 'T-01', isSire: true, opens: false });
	});

	it('tells the suggestion of an insemination, and when no bull is known', () => {
		const suggested = { label: 'Rambo' } as DiagnosisFemale['suggested_sire'];

		expect(sireCell(female({ sire_candidates: [bull(1, here), bull(2, here)], suggested_sire: suggested })).text).toBe('Sugerido: Rambo');
		expect(sireCell(female({ sire_candidates: [] }))).toEqual({ text: 'Sin toros registrados', isSire: false, opens: false });
	});
});

describe('the list of possible sires', () => {
	const orderBulls: OrderBull[] = [
		{ id: 1, identification: 'T-01', joined_at: '2026-09-01', retired_at: '2026-10-05' },
		{ id: 2, identification: 'T-02', joined_at: '2026-10-05', retired_at: null },
		{ id: 3, identification: 'T-03', joined_at: '2026-10-05', retired_at: '2026-10-20' }
	];

	it('sets apart the bulls of the order that were not with her', () => {
		const { withHer, others } = possibleSires(female({ sire_candidates: [bull(1, here)] }), orderBulls);

		expect(withHer).toEqual([{ key: 'caravan:1', name: 'T-01', lines: [{ text: '01/09/2026 al 30/09/2026', orderCode: null }] }]);
		expect(others.map((o) => [o.name, o.lines[0].text])).toEqual([
			['T-02', 'en la orden desde el 05/10/2026'],
			['T-03', 'en la orden del 05/10/2026 al 20/10/2026']
		]);
	});

	it('puts the ones of this order first, and the ones of others with their order', () => {
		const { withHer } = possibleSires(female({ sire_candidates: [bull(4, elsewhere), bull(1, here, ['2026-08-20'])] }), orderBulls);

		expect(withHer.map((s) => s.name)).toEqual(['T-01', 'T-04']);
		expect(withHer[0].lines[0].text).toBe('inseminada el 20/08/2026');
		expect(withHer[1].lines[0].orderCode).toBe('SO-2026-014');
	});

	it('reads the days in every shape', () => {
		expect(stayText('2026-12-25', '2026-12-25')).toBe('el 25/12/2026');
		expect(stayText(null, '2026-12-25')).toBe('hasta el 25/12/2026');
		expect(stayText(null, null)).toBe('sin fechas registradas');
	});
});

describe('a bull of no service', () => {
	it('is told apart and goes after the ones of the order', () => {
		const loose = [{ from: '2026-09-10', until: null, order_code: null, loose: true }];
		const { withHer } = possibleSires(female({ sire_candidates: [bull(2, loose), bull(1, here)] }), []);

		expect(withHer.map((s) => s.name)).toEqual(['T-01', 'T-02']);
		expect(withHer[1].lines).toEqual([{ text: 'desde el 10/09/2026', orderCode: null, loose: true }]);
	});
});
