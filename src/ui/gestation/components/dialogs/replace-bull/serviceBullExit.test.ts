/* Characterization of a bull that leaves a running service: replaced by another, or without a replacement. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	patch: vi.fn(),
	notice: vi.fn(),
	toast: vi.fn(),
	toastError: vi.fn(),
	toastWarning: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	success: vi.fn(),
	busy: undefined,
	origins: new Map() as Map<number, object>
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: () => ({ data: h.busy }),
	keepPreviousData: undefined
}));
vi.mock('react-router', () => ({ useNavigate: vi.fn(), useLocation: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: h.toast, error: h.toastError, warning: h.toastWarning } }));
vi.mock('notistack', () => ({
	useSnackbar: () => ({ enqueueSnackbar: (text: string, o: { variant: string }) => h.notice(o.variant, text) })
}));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, patch: h.patch } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/features/gestation/hooks/useServiceOrderBullOrigins', () => ({
	useServiceOrderBullOrigins: () => ({ data: h.origins })
}));
vi.mock('@/features/gestation/hooks/useServiceOrderJuntada', () => ({ useServiceOrderJuntada: () => ({}) }));
vi.mock('./RetiredBullSummaryCard', () => ({ default: 'Bull' }));
vi.mock('./ReplacementReasonSelector', () => ({ default: 'Reason' }));
vi.mock('./ReplacementDestinationStep', () => ({ default: 'Destination' }));
vi.mock('./ReplacementBullSelector', () => ({ default: 'Selector' }));

import { type DrawnNode, nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import RetireServiceBullDialog from '../RetireServiceBullDialog';
import ReplaceServiceBullDialog from './ReplaceServiceBullDialog';

const batch = (id: number, over: object = {}) => ({ id, name: `L${id}`, isActive: () => true, ...over });
const order = {
	id: 7,
	code: 'OS-7',
	batches: [{ batch_id: 10 }],
	male_caravan_ids: [100],
	all_male_caravan_ids: [100, 99],
	male_details: [{ male_caravan_id: 100, status: 'ACTIVE', joined_at: '2026-12-01 08:00:00' }],
	female_caravan_ids: [1, 2],
	female_exposures: [
		{ female_caravan_id: 1, reproductive_status: 'EXPOSED' },
		{ female_caravan_id: 2, reproductive_status: 'EXITED' }
	]
};
const batches = [
	batch(10),
	batch(20),
	batch(21, { provider_id: 3 }),
	batch(22, { is_system: true }),
	batch(23, { isActive: () => false }),
	batch(24)
];
const bull = { id: 100, identification: 'T-1' };
let component: (props: never) => unknown;

const draw = () =>
	nodesOf(
		render(() =>
			component({
				open: true,
				onClose: h.close,
				onSuccess: h.success,
				bull,
				order,
				batches,
				caravans: []
			} as never)
		)
	);
const find = (test: (node: DrawnNode) => boolean) => draw().find(test)?.props as Record<string, never> | undefined;
const part = (type: string) => find((n) => n.type === type) as unknown as Record<string, unknown>;
const change = (type: string, prop: string, value: unknown) => (part(type)[prop] as (v: unknown) => void)(value);
const press = async (text: string) => {
	(find((n) => n.props.children === text && 'onClick' in n.props)!.onClick as () => void)();
	await settle();

	return h.notice.mock.calls.splice(0);
};
const open = (which: unknown) => {
	unmount();
	component = which as typeof component;
	draw();
	draw();
};

beforeEach(() => {
	vi.resetAllMocks();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.origins = new Map([[100, { batch_id: 20, moved_on: '2026-12-01' }]]);
	h.post.mockResolvedValue({ data: {} });
});

const NEXT = 'Siguiente: Seleccionar Suplente';
const now = '2026-12-20T';

it.each([
	['replace', ReplaceServiceBullDialog, NEXT],
	['retire', RetireServiceBullDialog, 'Retirar toro']
])('%s: offers his own batch and checks the day and where he goes', async (_, which, action) => {
	open(which);
	const destination = part('Destination') as { batches: { id: number }[]; destinationBatchId: number };
	expect(destination.batches.map(({ id }) => id)).toEqual([20, 24]);
	expect(destination.destinationBatchId).toBe(20);

	change('Destination', 'onReplacementDateChange', '');
	expect(await press(action)).toEqual([['warning', 'Indicá la fecha.']]);
	change('Destination', 'onReplacementDateChange', '2026-12-21T08:00');
	expect(await press(action)).toEqual([['warning', 'La fecha 21/12/2026 es futura.']]);
	change('Destination', 'onReplacementDateChange', '2026-11-30T08:00');
	expect(await press(action)).toEqual([
		['warning', 'La fecha 30/11/2026 es anterior a la entrada del toro al servicio (01/12/2026).']
	]);

	change('Destination', 'onReplacementDateChange', '2026-12-19T08:00');
	change('Destination', 'onDestinationBatchChange', null);
	h.origins = new Map();
	expect(await press(action)).toEqual([]);
	expect(part('Destination').destinationMissing).toBe(true);
	expect(h.post).not.toHaveBeenCalled();
});

it('replaces him with the bull chosen', async () => {
	open(ReplaceServiceBullDialog);
	change('Reason', 'onSelectReason', 'LOW_LIBIDO');
	change('Destination', 'onNotesChange', ' rengo ');
	await press(NEXT);
	expect(part('Selector')).toMatchObject({ excludeCaravanIds: [100, 99], batchId: 10, femaleCaravanIds: [1] });
	change('Selector', 'onSelectReplacementId', 105);
	await press('Confirmar Sustitución');

	expect(h.post.mock.calls).toEqual([
		[
			'/service-orders/7/replace-bull',
			{
				retired_male_caravan_id: 100,
				replacement_male_caravan_id: 105,
				replacement_date: expect.stringContaining(now),
				reason: 'LOW_LIBIDO',
				destination_batch_id: 20,
				notes: 'rengo'
			}
		]
	]);
	expect([h.close, h.success].map((f) => f.mock.calls.length)).toEqual([1, 1]);
	expect(h.invalidate.mock.calls.map(([f]) => f.queryKey[0])).toEqual([
		'service-orders',
		'batches',
		'caravans',
		'pre-service-bulls'
	]);
});

it('a dead bull goes nowhere, and a refused replacement is said', async () => {
	open(ReplaceServiceBullDialog);
	change('Reason', 'onSelectReason', 'DEATH');
	await press(NEXT);
	change('Selector', 'onSelectReplacementId', 105);
	h.post.mockRejectedValueOnce({ response: { data: { message: 'El suplente está en otra orden.' } } });
	expect(await press('Confirmar Sustitución')).toEqual([['error', 'El suplente está en otra orden.']]);
	expect(h.post.mock.calls[0][1]).toMatchObject({ destination_batch_id: null, notes: null });

	h.post.mockRejectedValueOnce(new Error('red'));
	expect(await press('Confirmar Sustitución')).toEqual([['error', 'No se pudo sustituir el toro.']]);
	expect(h.close).not.toHaveBeenCalled();
});

it('retires him without a replacement', async () => {
	h.post.mockResolvedValue({ data: { remaining_active_bulls: 0, warning: 'Quedó sin toros' } });
	open(RetireServiceBullDialog);
	change('Destination', 'onNotesChange', '  ');
	await press('Retirar toro');

	expect(h.post.mock.calls).toEqual([
		[
			'/service-orders/7/retire-bull',
			{
				male_caravan_id: 100,
				retirement_date: expect.stringContaining(now),
				reason: 'LAMENESS_FOOT',
				destination_batch_id: 20,
				notes: null
			}
		]
	]);
	expect([h.toast.mock.calls, h.toastWarning.mock.calls]).toEqual([
		[['Toro retirado del servicio']],
		[['Quedó sin toros']]
	]);
	expect([h.close, h.success].map((f) => f.mock.calls.length)).toEqual([1, 1]);
});

it('a refused retirement keeps the dialog open', async () => {
	open(RetireServiceBullDialog);
	change('Reason', 'onSelectReason', 'DEATH');
	h.post.mockRejectedValueOnce({ response: { data: { message: 'Tiene un movimiento posterior.' } } });
	await press('Retirar toro');
	h.post.mockRejectedValueOnce(new Error('red'));
	await press('Retirar toro');

	expect(h.post.mock.calls[0][1]).toMatchObject({ reason: 'DEATH', destination_batch_id: null });
	expect(h.toastError.mock.calls).toEqual([['Tiene un movimiento posterior.'], ['Error al retirar el toro']]);
	expect(h.close).not.toHaveBeenCalled();
});
