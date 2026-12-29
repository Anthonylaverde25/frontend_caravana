import { expect, it } from 'vitest';
import { batchKindLabel } from './batchKindRules';

it('tells the activity and the type of a batch, without the general type', () => {
	const replacement = {
		activityName: 'Recría',
		typeCode: 'GROWING_REPLACEMENT_FEMALES',
		typeName: 'Vientres de Reposición'
	};

	expect(batchKindLabel(replacement)).toBe('Recría · Vientres de Reposición');
	expect(batchKindLabel({ activityName: 'Cría', typeCode: 'OPERATIONAL', typeName: 'Operativo' })).toBe('Cría');
	expect(batchKindLabel({ activityName: 'Cría', typeCode: null, typeName: null })).toBe('Cría');
	expect(batchKindLabel({ activityName: null, typeCode: 'QUARANTINE', typeName: 'Cuarentena' })).toBe('Cuarentena');
	expect(batchKindLabel({ activityName: null, typeCode: 'OPERATIONAL', typeName: 'Operativo' })).toBeNull();
});
