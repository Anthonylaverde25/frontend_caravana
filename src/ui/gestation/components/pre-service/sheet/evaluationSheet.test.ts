/* Characterization of the chute sheet: the act it issues, and how it reaches who signs it. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	snack: vi.fn(),
	exit: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	grants: [] as object[],
	bulls: [] as object[],
	vets: [] as object[]
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: ({ queryKey }: { queryKey: string[] }) => ({
		data: queryKey[0] === 'veterinarians' ? h.vets : h.grants
	})
}));
vi.mock('react-router', () => ({ useNavigate: () => h.navigate }));
vi.mock('notistack', () => ({
	useSnackbar: () => ({
		enqueueSnackbar: (text: string, { variant }: { variant: string }) => h.snack(variant, text)
	})
}));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/features/access/useCan', () => ({ useCan: () => () => true }));
vi.mock('@/features/gestation/hooks/usePreServiceBulls', () => ({ usePreServiceBulls: () => ({ data: h.bulls }) }));
vi.mock('src/components/ViewLayout', () => ({ default: 'Layout' }));
vi.mock('./BullEvaluationSheetTable', () => ({ BullEvaluationSheetTable: 'Table' }));
vi.mock('./SheetProfessionalHeader', () => ({ SheetProfessionalHeader: 'Header' }));
vi.mock('./SheetCloseDialog', () => ({ SheetCloseDialog: 'Close' }));
vi.mock('./SheetSummaryBar', () => ({ SheetSummaryBar: 'Summary' }));
vi.mock('./SheetEmptyState', () => ({ SheetEmptyState: 'Empty' }));
vi.mock('./SheetActionsBar', () => ({ SheetActionsBar: 'Actions' }));
vi.mock('../../veterinary-portal/access/PortalAccessIssuedBanner', () => ({ PortalAccessIssuedBanner: 'Issued' }));

import { nodesOf, render, settle, textOf, unmount } from '@/utils/testing/hookHarness';
import BullEvaluationSheetStage from './BullEvaluationSheetStage';

type Any = Record<string, never> & ((...args: unknown[]) => unknown);

let selectedIds: number[];

const nodes = () => {
	const tree = render(() =>
		(BullEvaluationSheetStage as (p: object) => unknown)({ selectedIds, onExit: h.exit })
	) as { props: { actions?: unknown } };

	return [...nodesOf(tree), ...nodesOf(tree.props.actions)];
};
const part = (type: string) => nodes().find((n) => n.type === type)?.props as unknown as Record<string, Any>;
const rows = () => part('Table').rows as unknown as Record<string, unknown>[];
const change = (id: number, field: string, value: unknown) => part('Table').onChangeRow(id, field, value);
const values = {
	institution: { nombre: ' ', cuit: '' },
	destination_plan: 'UNDECIDED',
	dispatch_note_number: '',
	dispatched_at: '',
	observations: '',
	signature_delivery: 'SIGNATURE_LINK',
	signature_link_scope: 'ACT',
	recipient_email: ''
};
const close = async (over: object = {}) => {
	part('Header').onChange('veterinarian_id', 4);
	part('Actions').onClose();
	expect(part('Close').open).toBe(true);
	part('Close').onConfirm({ ...values, ...over });
	await settle();
	await settle();
};
const act = { data: { data: { id: 70, protocol_number: 'ACT-70' } } };
const link = (over: object = {}, email: object = { sent: false, recipient: null, error: null }) => ({
	data: { data: { access_url: 'https://x/y', expires_at: '2026-12-23', ...over }, meta: { email } }
});
const refusal = (message?: string) => ({ response: { data: { message } } });
const issuedSaid = ['success', 'Acta ACT-70 emitida. Falta la firma del profesional.'];

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	selectedIds = [1, 3];
	h.grants = [];
	h.vets = [{ id: 4, name: 'Dra. Paz', user_id: null, email: 'p@x.test' }];
	h.bulls = [
		{
			caravan_id: 1,
			caravan_number: 'T-1',
			status: 'PENDING',
			scrotal_circumference_cm: 36.5,
			lab_samples: [
				{ sample_type: 'PREPUCE_SCRAPE', status: 'PENDING_RESULTS' },
				{ sample_type: 'BLOOD_SEROLOGY', status: 'NEGATIVE' }
			]
		},
		{ caravan_id: 2, caravan_number: 'T-2', status: 'FIT' },
		{
			caravan_id: 3,
			caravan_number: 'T-3',
			status: 'FIT',
			body_condition_score: 4,
			libido: 'ALTA',
			aplomo_notes: 'Bien',
			observations: 'manso'
		}
	];
});

it('starts from what is known of the bulls chosen, and only them', () => {
	expect(rows()).toEqual([]);
	expect(rows()).toEqual([
		{
			caravan_id: 1,
			caravan_number: 'T-1',
			initial_status: 'PENDING',
			scrotal_circumference: '36.5',
			body_condition_score: '3.5',
			libido: 'MEDIA',
			aplomo_notes: 'Aplomos correctos, sin afecciones.',
			prepuce_scrape: true,
			prepuce_scrape_tube: 'R-01-01',
			blood_serology: false,
			blood_serology_tube: 'S-01-01',
			observations: ''
		},
		{
			caravan_id: 3,
			caravan_number: 'T-3',
			initial_status: 'FIT',
			scrotal_circumference: '',
			body_condition_score: '4',
			libido: 'ALTA',
			aplomo_notes: 'Bien',
			prepuce_scrape: false,
			prepuce_scrape_tube: 'R-01-02',
			blood_serology: false,
			blood_serology_tube: 'S-01-02',
			observations: 'manso'
		}
	]);

	// The same bulls in another order keep what was edited; another bull starts the sheet again.
	change(3, 'libido', 'BAJA');
	selectedIds = [3, 1];
	nodes();
	expect(rows()[1].libido).toBe('BAJA');
	selectedIds = [1, 2, 3];
	nodes();
	expect(rows().map((row) => row.libido)).toEqual(['MEDIA', 'MEDIA', 'ALTA']);

	selectedIds = [];
	expect(part('Empty')).toBeTruthy();
});

it('is not closed without a professional, nor with a tube without its number', () => {
	nodes();
	const canClose = () => part('Actions').canClose;
	expect([canClose(), part('Summary').tubesCount]).toEqual([false, 1]);
	part('Header').onChange('veterinarian_id', 4);
	expect(canClose()).toBe(true);
	change(1, 'prepuce_scrape_tube', '');
	change(3, 'blood_serology', true);
	change(3, 'blood_serology_tube', '');
	expect([canClose(), part('Summary').tubesCount]).toEqual([false, 2]);
	const warning = () => textOf(nodes().find((n) => n.props.severity === 'error'));
	expect(warning()).toContain('2 filas tienen un tubo');
	part('Table').onApplyBatchValue('blood_serology', false);
	expect(h.snack.mock.calls).toEqual([['info', 'Valor aplicado a los 2 toros de la planilla.']]);
	expect(warning()).toContain('1 fila tiene un tubo');
	part('Table').onRemoveRow(1);
	expect([canClose(), rows().length]).toEqual([true, 1]);
	part('Table').onRemoveRow(3);
	expect(canClose()).toBe(false);
});

it('issues the act and a link for it alone, which stays on screen', async () => {
	nodes();
	change(1, 'scrotal_circumference', '37');
	change(3, 'body_condition_score', '');
	change(3, 'aplomo_notes', '');
	h.post.mockResolvedValueOnce(act).mockResolvedValueOnce(link());
	await close();

	expect(h.post.mock.calls).toEqual([
		[
			'/pre-service/evaluation-sheets',
			{
				veterinarian_id: 4,
				evaluation_date: '2026-12-20',
				sample_round: 1,
				institution: null,
				destination_plan: 'UNDECIDED',
				dispatch_note_number: null,
				dispatched_at: null,
				observations: null,
				bulls: [
					{
						caravan_id: 1,
						scrotal_circumference_cm: 37,
						body_condition_score: 3.5,
						libido: 'MEDIA',
						aplomo_notes: 'Aplomos correctos, sin afecciones.',
						observations: null,
						prepuce_scrape: true,
						prepuce_scrape_tube: 'R-01-01',
						blood_serology: false,
						blood_serology_tube: null
					},
					{
						caravan_id: 3,
						scrotal_circumference_cm: null,
						body_condition_score: null,
						libido: 'ALTA',
						aplomo_notes: null,
						observations: 'manso',
						prepuce_scrape: false,
						prepuce_scrape_tube: null,
						blood_serology: false,
						blood_serology_tube: null
					}
				]
			}
		],
		[
			'/veterinary-portal-tokens',
			{
				veterinarian_id: 4,
				diagnostic_protocol_id: 70,
				ttl_hours: 72,
				max_uses: null,
				label: 'Firma de acta de manga',
				send_email: false,
				recipient_email: null
			}
		]
	]);
	expect(h.snack.mock.calls).toEqual([issuedSaid]);
	expect([part('Close').open, (part('Issued').issued as unknown as { token: object }).token]).toEqual([
		false,
		{ access_url: 'https://x/y', expires_at: '2026-12-23' }
	]);
	expect(h.exit).not.toHaveBeenCalled();
	expect(h.invalidate.mock.calls.map(([{ queryKey }]) => queryKey[0])).toEqual([
		'pre-service-bulls',
		'diagnostic-protocols',
		'veterinary-portal-acts',
		'veterinary-portal-workspace',
		'veterinary-portal-tokens',
		'veterinary-portal-directory'
	]);
	part('Issued').onDismiss();
	expect([part('Issued'), h.exit.mock.calls.length]).toEqual([undefined, 1]);
});

it('a standing link opens every act of the professional, and may go by mail', async () => {
	nodes();
	h.post
		.mockResolvedValueOnce(act)
		.mockResolvedValueOnce(link({ access_url: null }, { sent: true, recipient: 'p@x.test' }));
	await close({
		signature_link_scope: 'STANDING',
		recipient_email: ' p@x.test ',
		institution: { nombre: 'Centro', cuit: '' },
		observations: 'ok'
	});

	expect(h.post.mock.calls[0][1]).toMatchObject({ institution: { nombre: 'Centro', cuit: '' }, observations: 'ok' });
	expect(h.post.mock.calls[1][1]).toEqual({
		veterinarian_id: 4,
		diagnostic_protocol_id: null,
		ttl_hours: 720,
		max_uses: null,
		label: 'Acceso del profesional — todas sus actas',
		send_email: true,
		recipient_email: 'p@x.test'
	});
	expect(h.snack.mock.calls).toEqual([issuedSaid, ['success', 'Enlace enviado a p@x.test. Vence el 2026-12-23.']]);
	expect(h.exit).toHaveBeenCalledOnce();
});

it('does not issue a second standing link to who already has one', async () => {
	const grant = {
		veterinarian_id: 4,
		is_usable: true,
		is_scoped_to_act: false,
		batch_id: null,
		expires_at: '2027-01-02'
	};
	h.grants = [
		{ ...grant, veterinarian_id: 5 },
		{ ...grant, is_usable: false },
		{ ...grant, is_scoped_to_act: true },
		{ ...grant, batch_id: 9 },
		grant
	];
	nodes();
	h.post.mockResolvedValueOnce(act);
	await close({ signature_link_scope: 'STANDING' });

	expect(part('Close').standingGrantExpiresAt).toBe('2027-01-02');
	expect(h.post).toHaveBeenCalledOnce();
	expect(h.snack.mock.lastCall).toEqual([
		'info',
		'Dra. Paz ya tiene un acceso vigente hasta el 2027-01-02, que abre esta acta. No se emitió un enlace nuevo.'
	]);
	expect(h.exit).toHaveBeenCalledOnce();

	// For this act alone, the link is issued anyway.
	h.post.mockResolvedValueOnce(act).mockResolvedValueOnce(link());
	await close();
	expect(h.post).toHaveBeenCalledTimes(3);
});

it('leaves the act in the inbox of who has a portal', async () => {
	h.vets = [{ id: 4, name: 'Dra. Paz', user_id: 8 }];
	nodes();
	h.post.mockResolvedValueOnce(act);
	await close({ signature_delivery: 'PORTAL_INBOX' });

	expect(part('Close')).toMatchObject({ hasPortalAccount: true, veterinarianName: 'Dra. Paz' });
	expect(h.post).toHaveBeenCalledOnce();
	expect(h.snack.mock.lastCall).toEqual(['info', 'Dra. Paz ya la tiene en su bandeja del portal para firmar.']);
	expect(h.exit).toHaveBeenCalledOnce();
});

it('without an act nothing else is done; without a link the act stands', async () => {
	nodes();
	h.post.mockRejectedValueOnce(refusal('El tubo R-01-01 ya existe.'));
	await close();
	h.post.mockRejectedValueOnce(new Error('red'));
	await close();
	expect(h.snack.mock.calls).toEqual([
		['error', 'El tubo R-01-01 ya existe.'],
		['error', 'Error al emitir el acta de manga.']
	]);
	expect([h.post.mock.calls.length, part('Close').open, h.exit.mock.calls.length]).toEqual([2, true, 0]);

	h.snack.mockClear();
	h.post.mockResolvedValueOnce(act).mockRejectedValueOnce(refusal('Sin permiso.'));
	await close();
	h.post.mockResolvedValueOnce(act).mockRejectedValueOnce(new Error('red'));
	await close();
	expect(h.snack.mock.calls).toEqual([
		issuedSaid,
		['error', 'Sin permiso.'],
		issuedSaid,
		['error', 'El acta se emitió, pero no se pudo generar el enlace de firma. Genérelo desde accesos temporales.']
	]);
	expect(h.exit).toHaveBeenCalledTimes(2);
});
