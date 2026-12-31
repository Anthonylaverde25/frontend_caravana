import { describe, expect, it } from 'vitest';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { CaravanWeightRecord, WeighingTypeCode } from '@/core/weighing/domain/entities/Weighing';
import { currentWeightKpi, weightGain } from './caravanDrawerModel';

const animal = (over: Partial<Caravan> = {}) =>
	({ current_weight: 340, entry_weight: 340, entry_date: '2024-09-15', ...over }) as Caravan;

const weighing = (type: WeighingTypeCode, weight: number, date: string, current: boolean) =>
	({ weighing_type: type, weight, weighing_date: date, current, affects_adpv: true }) as CaravanWeightRecord;

const entry = (current: boolean) => weighing('ENTRY', 340, '2024-09-15', current);

describe('currentWeightKpi', () => {
	it('names the entry weight with its date until the first weighing', () => {
		expect(currentWeightKpi(animal(), [entry(true)])).toEqual({ label: 'Peso de ingreso', detail: '15/09/2024' });
		expect(currentWeightKpi(animal(), [])).toEqual({ label: 'Peso de ingreso', detail: '15/09/2024' });
	});

	it('is the current weight from the first weighing on', () => {
		const weights = [weighing('CONTROL', 365, '2026-12-01', true), entry(false)];
		expect(currentWeightKpi(animal({ current_weight: 365 }), weights)).toEqual({
			label: 'Peso actual',
			detail: 'Pesado 01/12/2026'
		});
	});

	it('says it was never weighed when there is no weight at all', () => {
		expect(currentWeightKpi(animal({ current_weight: null, entry_weight: null }), []).detail).toBe('Sin pesaje');
	});
});

describe('weightGain', () => {
	it('measures no gain with the entry weighing alone', () => {
		expect(weightGain(animal(), [entry(true)]).sinceEntryKg).toBeNull();
	});

	it('measures it from the first weighing on', () => {
		const weights = [weighing('CONTROL', 365, '2026-12-01', true), entry(false)];
		expect(weightGain(animal({ current_weight: 365 }), weights).sinceEntryKg).toBe(25);
	});
});
