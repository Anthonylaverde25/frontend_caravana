/* Characterization of reading a photographed sheet, as the first page or as one more page, and of CACT-01. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ post: vi.fn(), invalidate: vi.fn(), query: null as unknown }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: (options: unknown) => {
		h.query = options;

		return { data: undefined, isFetching: false, isPlaceholderData: false };
	},
	keepPreviousData: undefined
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/ui/weaning-orders/components/separation/useSeparationWeaning', () => ({
	useSeparationWeaning: () => vi.fn()
}));
vi.mock('../components/scan/simulation', () => ({ generateSimulationSvg: () => 'svg' }));

import { render, unmount } from '@/utils/testing/hookHarness';
import { useCact01Pages } from './useCact01Pages';
import { useCact01SourceBatch } from './useCact01SourceBatch';
import { useCact01Submission } from './useCact01Submission';
import { useDest01Pages } from './useDest01Pages';
import { useIng03Pages } from './useIng03Pages';
import { usePar01Pages } from './usePar01Pages';
import { useScanSession } from './useScanSession';

const photo = new File(['x'], 'hoja.jpg', { type: 'image/jpeg' });
const read = (code: string | null, context: object = {}, rows: object[] = []) => ({
	data: { identified_template: code ? { code } : null, context, data: [{ mapped_rows: rows }] }
});
const mount = <T>(hook: () => T) => {
	unmount();

	return () => render(hook);
};

beforeEach(() => {
	vi.resetAllMocks();
	vi.stubGlobal('URL', { createObjectURL: () => 'blob:hoja' });
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

it('sends the photo and routes the screen to the template found', async () => {
	const session = mount(useScanSession);
	const found = vi.fn();
	const response = read('PAR-01', { lote: 'Sur' });
	h.post.mockResolvedValue(response);
	await session().startReading(photo, 'ING-01', found);

	const [path, form, options] = h.post.mock.calls[0];
	expect([path, (form as FormData).get('document'), options]).toEqual([
		'/work-templates/identify',
		photo,
		{ headers: { 'Content-Type': 'multipart/form-data' }, timeout: 210000 }
	]);
	expect(found).toHaveBeenCalledWith('PAR-01');
	expect(session()).toMatchObject({ isUploading: false, isProcessed: true, filePreviewUrl: 'blob:hoja', loadId: 1 });
	expect(session().takePendingLoad('PAR-01')).toEqual({
		kind: 'reading',
		code: 'PAR-01',
		response: response.data,
		file: photo
	});

	h.post.mockResolvedValue(read(null));
	await session().startReading(photo, 'TOR-01', found);
	expect(found).toHaveBeenLastCalledWith('TOR-01');
	await session().startReading(photo, '', found);
	expect(found).toHaveBeenLastCalledWith('ING-01');
});

it('says why the photo could not be read', async () => {
	const session = mount(useScanSession);

	for (const [failure, said] of [
		[{ message: 'HTTP 500', response: { data: { message: 'La foto está borrosa.' } } }, 'La foto está borrosa.'],
		[{ message: 'timeout of 210000ms exceeded' }, 'timeout of 210000ms exceeded'],
		[{ response: { data: { error: 'Sin modelo.' } } }, 'Sin modelo.'],
		[{}, 'No se pudo conectar con el microservicio AI. Verifique que el agente está en ejecución (puerto 8001).']
	] as const) {
		h.post.mockRejectedValueOnce(failure);
		await session().startReading(photo, 'ING-01', vi.fn());
		expect(session()).toMatchObject({
			errorMessage: said,
			filePreviewUrl: null,
			isUploading: false,
			isProcessed: false
		});
	}
});

const sheets = [
	{ code: 'CACT-01', hook: useCact01Pages, added: 'added', wrong: 'wrong_template', failed: null },
	{ code: 'DEST-01', hook: useDest01Pages, added: 'added', wrong: 'wrong_template', failed: null },
	{ code: 'PAR-01', hook: usePar01Pages, added: true, wrong: false, failed: false },
	{ code: 'ING-03', hook: useIng03Pages, added: true, wrong: false, failed: false }
];

it.each(sheets)('adds one more page of $code, only of that template', async ({ code, hook, added, wrong, failed }) => {
	const pages = mount(hook as typeof useCact01Pages);
	const add = async () => {
		const outcome = await pages().addPageFromFile(photo);
		const { pages: loaded, pageError, isIdentifying } = pages();

		return [outcome, loaded.length, pageError, isIdentifying];
	};

	h.post.mockResolvedValue(read(code));
	expect(await add()).toEqual([added, 1, null, false]);
	expect(pages().pages[0]).toMatchObject({ fileName: 'hoja.jpg', previewUrl: 'blob:hoja' });
	expect(h.post.mock.calls[0][0]).toBe('/work-templates/identify');
	expect((h.post.mock.calls[0][1] as FormData).get('document')).toBe(photo);
	h.post.mockResolvedValue(read('LSER-01'));
	expect(await add()).toEqual([
		wrong,
		1,
		`La hoja "hoja.jpg" no es una planilla ${code} (se detectó LSER-01).`,
		false
	]);
	h.post.mockResolvedValue(read(null));
	expect(await add()).toEqual([wrong, 1, `La hoja "hoja.jpg" no es una planilla ${code}.`, false]);
	h.post.mockRejectedValueOnce({ message: 'HTTP 422', response: { data: { message: 'Archivo inválido.' } } });
	expect(await add()).toEqual([failed, 1, 'Archivo inválido.', false]);
	h.post.mockRejectedValueOnce({ message: 'Network Error' });
	expect(await add()).toEqual([failed, 1, 'Network Error', false]);
	h.post.mockRejectedValueOnce({});
	expect(await add()).toEqual([failed, 1, 'No se pudo analizar la hoja.', false]);
});

it('keeps a page of another movement, order or reception out of the sheet', async () => {
	const refused = async (hook: unknown, code: string, first: object, second: object) => {
		const pages = mount(hook as typeof useCact01Pages);
		h.post.mockResolvedValueOnce(read(code, first)).mockResolvedValueOnce(read(code, second));
		await pages().addPageFromFile(photo);
		const outcome = await pages().addPageFromFile(photo);

		return [outcome, pages().pages.length, pages().pageError];
	};

	expect(await refused(useCact01Pages, 'CACT-01', { lote_origen: 'Sur' }, { lote_origen: 'Norte' })).toEqual([
		'pending_mismatch',
		1,
		null
	]);
	expect(await refused(usePar01Pages, 'PAR-01', { orden_paricion: 'OP-1' }, {})).toEqual([
		false,
		1,
		'La hoja "hoja.jpg" dice orden (sin código) y la hoja 1 OP-1: cargala por separado.'
	]);
	expect(
		await refused(
			useIng03Pages,
			'ING-03',
			{ orden_ingreso: 'OI-2026-001', hoja_recepcion: 'R1' },
			{ orden_ingreso: 'OI-2026-001', hoja_recepcion: 'R2' }
		)
	).toEqual([
		false,
		1,
		'La hoja "hoja.jpg" es de OI-2026-001 R2 y la primera de OI-2026-001 R1: cada hoja de recepción se carga por separado.'
	]);
});

/* CACT-01 */

const metadata = {
	actividad_origen: ' Cría ',
	actividad_destino_id: 3,
	actividad_destino: 'Invernada',
	lote_origen: 'Sur',
	lote_destino: '',
	destino_por_animal: true,
	fecha_movimiento: '2026-12-20',
	sistema_manejo: 'CORRAL',
	total_cabezas: '2',
	peso_total: '410,5',
	responsable: ' ',
	observaciones: 'ojo',
	orden_transferencia: 'OT-2026-004'
};
const row = (id: string, over: object = {}) => ({
	id,
	pageKey: 'p',
	caravana: ` ${id} `,
	peso_actual: '200,5',
	sexo: 'M',
	categoria: 'Ternero',
	dientes: '',
	destination_key: 'A',
	manejo: 'C',
	cs_nueva: 'Novillito',
	observations: '',
	...over
});
const destinations = [
	{ key: 'A', label: 'A', mode: 'existing', batchId: 8, name: 'x', activityId: 3, batchTypeId: 1, isConfined: null },
	{ key: 'B', label: 'B', mode: 'new', batchId: 9, name: ' Nuevo ', activityId: 3, batchTypeId: 2, isConfined: true }
];
const rows = [row('A1'), row('A2', { peso_actual: 'x', systemFilled: { categoria: true }, destination_key: 'B' })];
const sheet = [metadata, 5, destinations, rows] as unknown as Parameters<
	ReturnType<typeof useCact01Submission>['obtainOrder']
>;
const payload = {
	origin: 'SHEET',
	transfer_order_id: 44,
	orden_transferencia: 'OT-2026-004',
	source_batch_id: 5,
	fecha_movimiento: '2026-12-20',
	actividad_origen: 'Cría',
	actividad_destino_id: 3,
	actividad_destino: 'Invernada',
	sistema_manejo: 'CORRAL',
	total_cabezas: 2,
	peso_total: 410.5,
	responsable: null,
	observaciones: 'ojo',
	destinations: [
		{ key: 'A', target_batch_id: 8, new_batch: null },
		{
			key: 'B',
			target_batch_id: null,
			new_batch: { name: 'Nuevo', activity_id: 3, batch_type_id: 2, is_confined: true }
		}
	],
	rows: [
		{
			caravana: 'A1',
			peso_actual: 200.5,
			categoria: 'Ternero',
			dientes: null,
			destination_key: 'A',
			manejo: 'C',
			cs_nueva: 'Novillito',
			observations: null
		},
		{
			caravana: 'A2',
			peso_actual: null,
			categoria: null,
			dientes: null,
			destination_key: 'B',
			manejo: 'C',
			cs_nueva: 'Novillito',
			observations: null
		}
	]
};
const invalidated = () =>
	h.invalidate.mock.calls.splice(0).map(([filter]) => (filter as { queryKey: string[] }).queryKey[0]);

it('confirms the movement as the sheet says it', async () => {
	const submission = mount(useCact01Submission);
	h.post.mockResolvedValue({ data: { data: { destinations: [] } } });
	expect(await submission().submit(...sheet, 44)).toEqual({ destinations: [] });
	expect(h.post.mock.calls).toEqual([['/work-templates/cact-01/process', payload]]);
	expect(invalidated()).toEqual(['caravans', 'batches', 'activities', 'batch-weight-history', 'transfer-orders']);
	expect(submission().repair).toBeNull();
});

it('obtains an order without sending the code that found none', async () => {
	const submission = mount(useCact01Submission);
	h.post.mockResolvedValue({ data: { data: { id: 9, code: 'OT-9' } } });
	expect(await submission().obtainOrder(...sheet)).toEqual({ id: 9, code: 'OT-9' });
	expect(h.post.mock.calls).toEqual([
		['/work-templates/cact-01/order', { ...payload, orden_transferencia: null, transfer_order_id: null }]
	]);
	expect(invalidated()).toEqual(['transfer-orders']);
});

it('takes to the repair screen what the server objected to, by row', async () => {
	const submission = mount(useCact01Submission);
	const refuse = (data: object) => h.post.mockRejectedValueOnce({ response: { status: 422, data } });
	const wrong = [{ code: 'X', message: 'No está en el lote.' }];

	refuse({
		message: 'Revisá.',
		header_errors: [{ field: 'fecha_movimiento', code: 'F', message: 'Futura.' }],
		row_errors: [
			{ row_index: 1, caravana: 'A2', errors: wrong },
			{ row_index: 7, caravana: 'Z', errors: wrong }
		]
	});
	expect(await submission().submit(...sheet, 44)).toBeNull();
	expect(submission().repair).toEqual({
		message: 'Revisá.',
		headerErrors: [{ field: 'fecha_movimiento', code: 'F', message: 'Futura.' }],
		rowErrorsById: { A2: wrong },
		editedRowIds: new Set()
	});
	submission().markRowEdited('A2');
	expect(submission().repair!.editedRowIds).toEqual(new Set(['A2']));

	refuse({ message: 'Mal.', errors: { 'destinations.0.key': ['Falta.'], peso_total: [] } });
	expect(await submission().obtainOrder(...sheet)).toBeNull();
	expect(submission().repair!.headerErrors).toEqual([
		{ field: 'destinations', code: 'INVALID_FIELD', message: 'Falta.' },
		{ field: 'peso_total', code: 'INVALID_FIELD', message: 'Dato inválido.' }
	]);
	refuse({});
	await submission().submit(...sheet, 44);
	expect(submission().repair).toMatchObject({
		message: 'La planilla tiene errores. Corríjalos antes de confirmar.',
		headerErrors: [{ field: 'general', code: 'DOMAIN_ERROR', message: 'La planilla fue rechazada.' }]
	});
	expect(invalidated()).toEqual([]);
	h.post.mockResolvedValue({ data: { data: {} } });
	await submission().submit(...sheet, 44);
	expect(submission().repair).toBeNull();
});

it('asks for the source batch with the name written and the tags listed', async () => {
	const pages = {
		sourceBatchOrigin: 'proposal',
		setSourceBatchId: vi.fn(),
		fillFromSystem: vi.fn(),
		metadata: { lote_origen: 'Sur' },
		rows: [{ caravana: ' b2 ' }, { caravana: 'a1' }, { caravana: 'A1' }, { caravana: '' }]
	} as unknown as Parameters<typeof useCact01SourceBatch>[0];
	mount(() => useCact01SourceBatch(pages, []))();

	const { queryFn, enabled } = h.query as { queryFn: () => Promise<unknown>; enabled: boolean };
	h.post.mockResolvedValue({ data: { data: { basis: 'none' } } });
	expect([enabled, await queryFn()]).toEqual([true, { basis: 'none' }]);
	expect(h.post.mock.calls).toEqual([
		['/work-templates/cact-01/source-batch', { lote_origen: 'SUR', caravanas: ['A1', 'B2'] }]
	]);
});
