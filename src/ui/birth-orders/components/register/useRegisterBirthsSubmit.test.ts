/* Characterization of "Registrar partos": what is missing, what is sent and how a refusal is marked. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	warning: vi.fn(),
	done: vi.fn(),
	invalidate: vi.fn()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: h.warning } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { useBirthRollState } from '../grid/useBirthRollState';
import { useRegisterBirthsSubmit } from './useRegisterBirthsSubmit';

const female = (caravanId: number, identification: string) => ({
	caravanId,
	identification,
	categoryLabel: 'Vaca',
	batchName: 'Cría 1',
	dueDate: null,
	stage: null,
	sires: [],
	overdueReportedAt: null
});
const females = [female(1, 'V-1'), female(2, 'v-2'), female(3, 'V-3')];
const header = { employeeId: 4, completedByEmployeeId: 3, observations: '  Llovió ' };
const draw = () =>
	render(() => {
		const roll = useBirthRollState(females);
		const submit = useRegisterBirthsSubmit({ females, roll, header, onDone: h.done });

		return { ...submit, roll };
	});
// The error effect runs after the first render and shows on the next one.
const drawn = () => {
	draw();

	return draw();
};
const send = async () => {
	draw().submit();
	await settle();
};
const live = { outcome: 'LIVE', birthDate: '2026-12-20', calfSex: 'H', calfWeight: '32.5' } as const;
const nothing = {
	calf_identification: null,
	calf_weight: null,
	calf_not_weighed: false,
	calf_breed_id: null,
	calf_color_id: null,
	calf_teeth: null,
	father_id: null
};

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
});

it('asks for at least one result', async () => {
	await send();

	expect(h.warning.mock.calls).toEqual([
		['Marcá el resultado de al menos un vientre. Los que quedan sin resultado no se registran.']
	]);
	expect(h.post).not.toHaveBeenCalled();
});

it.each([
	[{ outcome: 'LIVE' }, 'falta la fecha'],
	[{ overdue: true }, 'falta la fecha en que se constató que no parió'],
	[{ outcome: 'LIVE', birthDate: '2026-12-20' }, 'falta el sexo de la cría'],
	[{ ...live, calfWeight: '0' }, 'el peso tiene que ser mayor a cero'],
	[{ ...live, calfWeight: ' ' }, 'falta el peso al nacer (o marcá «Se pesa después»)']
] as const)('says what a row lacks: %j', async (value, problem) => {
	draw().state.patch(1, value);

	await send();

	expect(h.warning.mock.calls).toEqual([[`Revisá 1 fila(s) antes de registrar: V-1: ${problem}.`]]);
	expect(h.post).not.toHaveBeenCalled();
});

it('sends only the females with a result, each with the data its result admits', async () => {
	const incident = { reason: 'SCALE' } as never;
	h.post.mockResolvedValueOnce({
		data: {
			order: { id: 5 },
			orders: [
				{ code: 'PA-5', created: true, message: 'Se abrió.', warnings: [{ message: 'Aviso 1' }] },
				{ code: 'PA-2', created: false, message: 'Un parto.', warnings: [] }
			]
		}
	});
	draw().state.patch(1, {
		...live,
		calfIdentification: ' C-1 ',
		calfBreedId: 7,
		calfColorId: 8,
		fatherId: 9,
		observations: ' ok '
	});
	draw().state.patch(2, { ...live, outcome: 'STILLBORN', calfIdentification: 'C-2', calfBreedId: 7, fatherId: 9 });
	draw().roll.setIncident(incident);

	await send();

	expect(h.post.mock.calls).toEqual([
		[
			'/birth-orders/register',
			{
				period_start: null,
				period_end: null,
				employee_id: 4,
				completed_by_employee_id: 3,
				observations: 'Llovió',
				animals: [
					{
						caravan_id: 1,
						outcome: 'LIVE',
						overdue: false,
						calf_identification: 'C-1',
						calf_sex: 'H',
						calf_weight: 32.5,
						calf_not_weighed: false,
						calf_breed_id: 7,
						calf_color_id: 8,
						calf_teeth: 0,
						father_id: 9,
						birth_date: '2026-12-20',
						observations: 'ok'
					},
					{
						...nothing,
						caravan_id: 2,
						outcome: 'STILLBORN',
						overdue: false,
						calf_sex: 'H',
						birth_date: '2026-12-20',
						observations: null
					}
				],
				// Nobody is weighed later: the declared problem does not travel.
				weighing_incident: null
			}
		]
	]);
	expect(h.success.mock.calls).toEqual([['PA-5: Se abrió.'], ['PA-2 (orden existente): Un parto.']]);
	expect(h.warning.mock.calls).toEqual([['Aviso 1', { duration: 8000 }]]);
	expect(h.invalidate.mock.calls.map(([{ queryKey }]) => queryKey[0])).toEqual([
		'birth-orders',
		'caravans',
		'batches',
		'batch',
		'activities',
		'births-history',
		'batch-weight-history',
		'paternity',
		'gestation-dashboard',
		'milestone-weighings'
	]);
	expect(h.done.mock.calls).toEqual([[5]]);
});

it('sends the problem of the weighing with a calf weighed later', async () => {
	h.post.mockResolvedValueOnce({ data: { order: { id: 5 }, orders: [] } });
	draw().state.patch(1, { ...live, calfWeight: '' });
	expect(draw().roll.weights).toEqual({ missingIds: [1], weighLater: 0 });
	draw().roll.markWeighLater([1]);
	draw().roll.setIncident({ reason: 'SCALE' } as never);

	await send();

	expect(h.post.mock.calls[0][1]).toMatchObject({
		animals: [{ calf_weight: null, calf_not_weighed: true }],
		weighing_incident: { reason: 'SCALE' }
	});
});

it('fills the date only in the rows with a result and without one', () => {
	draw().state.patch(1, { outcome: 'LIVE' });
	draw().state.patch(2, { overdue: true, birthDate: '2026-12-01' });
	draw().state.patch(3, { observations: 'nada' });
	draw().roll.fillMissingDates('2026-12-24');

	const { roll } = draw();

	expect([1, 2, 3].map((id) => roll.valueOf(id).birthDate)).toEqual(['2026-12-24', '2026-12-01', '']);
	expect(roll.counts).toEqual({ LIVE: 1, STILLBORN: 0, PERINATAL_DEATH: 0, ABORTION: 0, OVERDUE: 1 });
	expect(roll.unresolved).toBe(1);
});

it('marks the refused cells, and clears each one as it is corrected', async () => {
	h.post.mockRejectedValueOnce({
		response: {
			status: 422,
			data: {
				message: 'La planilla tiene errores.',
				row_errors: [
					{
						row_index: 0,
						caravana_madre: 'V-2',
						errors: [
							{ code: 'A', field: 'peso', message: 'Peso raro.' },
							{ code: 'B', field: 'sexo', message: 'Sexo raro.' },
							{ code: 'C', message: 'No se puede.' }
						]
					},
					{ row_index: 1, caravana_madre: 'OTRA', errors: [{ code: 'D', message: 'x' }] }
				]
			}
		}
	});
	draw().state.patch(2, live);

	await send();

	expect(h.error.mock.calls).toEqual([['V-2: Peso raro.']]);
	expect(h.done).not.toHaveBeenCalled();
	expect(drawn().errors).toEqual({
		2: [
			{ field: 'calfWeight', message: 'Peso raro.' },
			{ field: 'calfSex', message: 'Sexo raro.' },
			{ field: null, message: 'No se puede.' }
		]
	});
});

it('shows a refusal that names no female', async () => {
	h.post.mockRejectedValueOnce({ response: { data: { header_errors: [{ message: 'La orden está cerrada.' }] } } });
	draw().state.patch(1, live);

	await send();

	expect(h.error.mock.calls).toEqual([['La orden está cerrada.']]);
	expect(drawn().errors).toEqual({});
});

it('says something when the server does not answer', async () => {
	h.post.mockRejectedValueOnce(new Error('Network Error'));
	draw().state.patch(1, live);

	await send();

	expect(h.error.mock.calls).toEqual([['No se pudieron registrar los partos']]);
});
