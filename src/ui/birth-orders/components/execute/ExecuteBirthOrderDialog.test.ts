/* Characterization of "Ejecutar orden" (a round): what it lists, sends and shows when refused. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	warning: vi.fn(),
	close: vi.fn(),
	invalidate: vi.fn()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: h.warning } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeEmployeeId: 3 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@mui/material', () => ({
	Alert: 'Alert',
	Box: 'Box',
	Button: 'Button',
	CircularProgress: 'CircularProgress',
	Dialog: 'Dialog',
	DialogActions: 'DialogActions',
	DialogContent: 'DialogContent',
	DialogTitle: 'DialogTitle',
	IconButton: 'IconButton',
	Typography: 'Typography'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/components/employees/EmployeeAssigneeSelect', () => ({ default: 'Assignee' }));
vi.mock('../grid/BirthRollGrid', () => ({ default: 'Grid' }));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import { ExecuteBirthOrderDialog } from './ExecuteBirthOrderDialog';

const line = (caravan_id: number, status: string, estimated_due_date: string | null) => ({
	caravan_id,
	identification: `V-${caravan_id}`,
	category_label: 'Vaca',
	current_batch_name: 'Cría 1',
	source_batch_name: null,
	estimated_due_date,
	gestation_stage: null,
	sires: [],
	status,
	overdue_reported_at: status === 'OVERDUE' ? '2026-12-01' : null
});
const order = {
	id: 9,
	code: 'PA-9',
	assignee: null,
	pending_head_count: 3,
	overdue_head_count: 1,
	animals: [
		line(1, 'PENDING', null),
		line(2, 'BORN', '2026-12-01'),
		line(3, 'PENDING', '2027-01-05'),
		line(4, 'OVERDUE', '2026-12-10')
	]
};
const content = (
	ExecuteBirthOrderDialog as (props: object) => { props: { children: { type: unknown; props: object } } }
)({
	order,
	onClose: h.close
}).props.children;
const once = () => nodesOf(render(() => (content.type as (props: object) => unknown)(content.props)));
const draw = () => {
	once();

	return once();
};
const grid = () => draw().find((n) => n.type === 'Grid')!.props;
const patch = (id: number, change: object) =>
	(grid().state as { patch: (id: number, change: object) => void }).patch(id, change);
const send = async () => {
	(draw().find((n) => n.type === 'Button' && n.props.variant === 'contained')?.props.onClick as () => void)();
	await settle();
};
const alerts = () =>
	draw()
		.filter((n) => n.type === 'Alert')
		.map((n) => [n.props.children].flat().join(''));

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
});

it('lists the open females, overdue first and then soonest due', () => {
	expect((grid().females as { caravanId: number }[]).map((f) => f.caravanId)).toEqual([4, 3, 1]);
	expect(grid().allowOverdue).toBe(true);
});

it('asks for at least one result', async () => {
	await send();

	expect(h.warning.mock.calls).toEqual([
		['Marcá el resultado de al menos un vientre. Los que quedan sin resultado siguen pendientes.']
	]);
	expect(h.post).not.toHaveBeenCalled();
});

it('says what a row lacks', async () => {
	patch(1, { outcome: 'LIVE' });
	patch(3, { overdue: true });

	await send();

	expect(h.warning.mock.calls).toEqual([
		['Revisá 2 fila(s) antes de registrar: V-3: falta la fecha en que se constató que no parió.']
	]);
	expect(h.post).not.toHaveBeenCalled();
});

it('sends the round and tells what it left', async () => {
	h.post.mockResolvedValueOnce({
		data: {
			data: {
				birth_order: { code: 'PA-9', status: 'PARTIAL' },
				live_count: 1,
				stillborn_count: 0,
				perinatal_death_count: 0,
				overdue_new_count: 1,
				warnings: [1, 2, 3, 4, 5].map((n) => ({ message: `Aviso ${n}` }))
			}
		}
	});
	patch(1, { outcome: 'LIVE', birthDate: '2026-12-20', calfSex: 'M', calfWeight: '30' });
	patch(3, { overdue: true, birthDate: '2026-12-21' });

	await send();

	expect(h.post.mock.calls).toEqual([
		[
			'/birth-orders/9/execute',
			{
				animals: [
					expect.objectContaining({ caravan_id: 3, outcome: null, overdue: true, birth_date: '2026-12-21' }),
					expect.objectContaining({ caravan_id: 1, outcome: 'LIVE', calf_weight: 30 })
				],
				weighing_incident: null,
				completed_by_employee_id: 3
			}
		]
	]);
	expect(h.success.mock.calls).toEqual([
		[
			'Orden PA-9 parcial: 1 parto(s), 0 nació(eron) muerto(s), 0 murió(eron) al pie, 1 parto(s) vencido(s) avisado(s)'
		]
	]);
	expect(h.warning.mock.calls.map(([message]) => message)).toEqual(['Aviso 1', 'Aviso 2', 'Aviso 3', 'Aviso 4']);
	expect(h.invalidate).toHaveBeenCalledTimes(10);
	expect(h.close).toHaveBeenCalledOnce();
});

it('marks the refused cells and clears the corrected one', async () => {
	h.post.mockRejectedValueOnce({
		response: {
			data: {
				message: 'x',
				row_errors: [
					{
						row_index: 0,
						caravana_madre: 'v-1',
						errors: [{ code: 'A', field: 'fecha_nacimiento', message: 'Fecha futura.' }]
					}
				]
			}
		}
	});
	patch(1, { outcome: 'STILLBORN', birthDate: '2027-12-20' });

	await send();

	expect(grid().errors).toEqual({ 1: [{ field: 'birthDate', message: 'Fecha futura.' }] });
	expect(alerts()).toEqual(['1 vientre(s) con problemas: están marcados en la grilla. No se registró nada.']);
	expect(h.error).not.toHaveBeenCalled();
	expect(h.close).not.toHaveBeenCalled();

	patch(1, { birthDate: '2026-12-20' });

	expect(grid().errors).toEqual({});
	expect(alerts()).toEqual([]);
});

it.each([
	[{ response: { data: { message: 'La orden está anulada.' } } }, 'La orden está anulada.'],
	[new Error('Network Error'), 'No se pudo registrar la recorrida.']
])('says in the window a refusal that names nobody', async (refusal, text) => {
	h.post.mockRejectedValueOnce(refusal);
	patch(1, { outcome: 'STILLBORN', birthDate: '2026-12-20' });

	await send();

	expect(alerts()).toEqual([text]);
	expect(h.error).not.toHaveBeenCalled();
});
