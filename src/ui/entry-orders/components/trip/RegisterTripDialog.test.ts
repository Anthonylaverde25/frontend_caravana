/* Characterization of "Registrar viaje": what of the reception it sends, with which DTE. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	invalidate: vi.fn(),
	done: vi.fn(),
	onSuccess: vi.fn(),
	onError: vi.fn()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('react-router', () => ({ useNavigate: vi.fn(), useLocation: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: h.success, error: vi.fn(), warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('../reception/ReceiveWithCaravansDialog', () => ({ default: 'Reception' }));
vi.mock('../dte/DteEntryForm', () => ({ default: 'DteForm' }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import type { DteDraft } from '../dte/useDteDraft';
import type { ReceptionSender } from '../reception/useDteReception';
import RegisterTripDialog from './RegisterTripDialog';

const order = { id: 3, undeclared_head_count: 5 } as EntryOrder;
const draw = (dte: EntryOrderDte | null = null) => {
	const { props } = render(() => RegisterTripDialog({ order, dte, onClose: vi.fn(), onDone: h.done })) as unknown as {
		props: {
			dte: EntryOrderDte;
			trip: { sender: ReceptionSender; dteForm: { props: { draft: DteDraft } } | null };
		};
	};

	return { dte: props.dte, sender: props.trip.sender, draft: props.trip.dteForm?.props.draft };
};
const reception = {
	method: 'MANUAL' as const,
	received_at: '2026-12-20',
	dte_id: 0,
	animals: [{ caravana: 'a1' }] as never[],
	received_head_count: null,
	missing_head_count: 4,
	reason: 'quedaron',
	tri_number: 'T',
	heads_by_batch: [],
	destination_reason: null,
	completed_by_employee_id: 6
};
const trip = {
	received_at: '2026-12-20',
	animals: [{ caravana: 'a1' }],
	missing_head_count: 4,
	reason: 'quedaron',
	tri_number: 'T',
	destination_reason: null
};
const send = async (dte: EntryOrderDte | null = null, payload: object = reception) => {
	draw(dte).sender.send(payload as never, h);
	await settle();

	return draw(dte);
};

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.post.mockResolvedValue({ data: { order: { code: 'OI-3', status_label: 'En tránsito' }, warnings: [] } });
});

it('writes the DTE of the trip, offered with the head still undeclared', async () => {
	draw();
	expect(draw().dte).toMatchObject({ id: 0, head_count: 5, pending_count: 5 });
	expect((await send()).draft?.headerErrors.map((e) => e.field)).toEqual(['dte_number']);
	expect(h.post).not.toHaveBeenCalled();

	draw().draft?.setDteNumber('D-1');
	await send();

	const dte = { dte_number: 'D-1', dte_date: '2026-12-20', head_count: 5, observations: null };
	expect(h.post.mock.calls).toEqual([['/entry-orders/3/trips', { ...trip, dte_id: null, dte }]]);
	expect(h.success.mock.calls).toEqual([
		['Viaje registrado en OI-3: 1 caravana · 4 cabezas no bajaron. Orden en tránsito.']
	]);
	expect(h.onSuccess).toHaveBeenCalledOnce();
	expect(h.done.mock.calls).toEqual([[3]]);
});

it('uses the DTE already loaded, with the destinations when they change the plan', async () => {
	const destinations = [{ category_position: 1, sex_scope: 'ALL', destination_batch_id: 10 }];

	await send({ id: 9 } as EntryOrderDte, { ...reception, destinations });

	expect(h.post.mock.calls).toEqual([['/entry-orders/3/trips', { ...trip, destinations, dte_id: 9, dte: null }]]);
});

it('a refusal marks the DTE fields and goes on to the reception', async () => {
	const error = (field: string) => ({ field, code: 'X', message: 'no' });
	h.post.mockRejectedValueOnce({
		response: { data: { header_errors: [error('dte_number'), error('received_at')] } }
	});
	draw();
	draw().draft?.setDteNumber('D-1');

	expect((await send()).draft?.headerErrors).toEqual([error('dte_number')]);
	expect(h.onError).toHaveBeenCalledOnce();
	expect(h.done).not.toHaveBeenCalled();
});
