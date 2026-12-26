/* Characterization of the scanned sheets: what each review checks, sends and does with a refusal. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	invalidate: vi.fn(),
	weaningOrder: {} as object,
	birthOrder: {} as object,
	sourceName: '',
	batches: [] as object[]
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('@/contexts/CompanyContext', () => ({
	useCompany: () => ({ activeCompanyId: 1, companies: [{ id: 1, renspa: '01.0' }] })
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/features/activities/hooks/useActivities', () => ({ useActivities: () => ({ data: [{ name: 'Cría' }] }) }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('../components/scan', () => ({
	Dest01RepairDialog: 'Repair',
	ScanDest01Workspace: 'Workspace',
	Lser01RepairDialog: 'Repair',
	ScanLser01MetadataHeader: 'Header',
	ScanLser01Table: 'Table',
	ScanTor01MetadataHeader: 'Header',
	ScanTor01Table: 'Table'
}));
vi.mock('../components/scan/par01/ScanPar01Workspace', () => ({ ScanPar01Workspace: 'Workspace' }));
vi.mock('../components/scan/ing01/ScanIng01MetadataHeader', () => ({ ScanIng01MetadataHeader: 'Header' }));
vi.mock('../components/scan/ing01/ScanIng01Table', () => ({ ScanIng01Table: 'Table' }));
vi.mock('../hooks/useDest01SourceBatch', () => ({ useDest01SourceBatch: () => ({ noteName: h.sourceName }) }));
vi.mock('../hooks/useDest01WeaningOrder', () => ({ useDest01WeaningOrder: () => h.weaningOrder }));
vi.mock('../hooks/usePar01BirthOrder', () => ({ usePar01BirthOrder: () => h.birthOrder }));
vi.mock('../templates/lser01/useLser01Order', () => ({ useLser01Order: () => ({ batches: h.batches }) }));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import { useScanSession, type ScanSession } from '../hooks/useScanSession';
import { Dest01ScanAdapter } from './dest01/Dest01ScanAdapter';
import { Ing01ScanAdapter } from './ing01/Ing01ScanAdapter';
import { Lser01ScanAdapter } from './lser01/Lser01ScanAdapter';
import { Par01ScanAdapter } from './par01/Par01ScanAdapter';
import { Tor01ScanAdapter } from './tor01/Tor01ScanAdapter';
import type { PendingLoad, ReadRecord, ScanAdapterProps, ScanTemplateAdapter } from './types';

type Fn = (...args: unknown[]) => unknown;

let session: ScanSession;
let adapter: (props: ScanAdapterProps) => unknown;
let load: PendingLoad;

const draw = () =>
	render(() => {
		const real = useScanSession();
		session = { ...real, takePendingLoad: () => load };

		return adapter({ code: load.code, session, children: (review) => review as never });
	}) as ScanTemplateAdapter;
/** The review once everything it set while drawing has settled. */
const review = () => {
	for (let i = 0; i < 3; i += 1) draw();

	return draw();
};
const part = (type: string) => {
	const { workspace, dialogs } = review();

	return nodesOf([workspace, dialogs]).find((node) => node.type === type)?.props as Record<string, unknown>;
};
const state = () => part('Workspace').state as Record<string, Fn> & { rows: { id: string }[] };
const cells = (row: ReadRecord) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, { value }]));
const read = (code: string, which: typeof adapter, context: ReadRecord, rows: ReadRecord[]) => {
	unmount();
	adapter = which;
	load = {
		kind: 'reading',
		code,
		response: { context, data: [{ mapped_rows: rows.map(cells) }] },
		file: new File(['x'], 'hoja.png')
	};

	return review();
};
const save = async () => {
	review().onSave();
	await settle();
	await settle();

	return review();
};
const checks = () => {
	const { errors, warnings, validRowsCount } = review().validation;

	return { errors, warnings, validRowsCount };
};
const refused = (data: object, status = 422) => ({ message: `status ${status}`, response: { status, data } });
const invalidated = () => h.invalidate.mock.calls.map(([{ queryKey }]) => queryKey[0]);
/** How the save ended, as the shared screen shows it. */
const ended = () => {
	review();

	return [session.errorMessage, session.isSuccessDialogOpen, session.saveSuccessResult, session.isSaving];
};
const FAILURES: [object, string][] = [
	[refused({ message: 'Sin permiso.' }, 403), 'Sin permiso.'],
	[refused({}, 500), 'status 500'],
	[{ message: 'Network Error' }, 'Network Error']
];

beforeEach(() => {
	vi.resetAllMocks();
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.weaningOrder = { code: '', order: null, notFound: false };
	h.birthOrder = { code: '', order: null, notFound: false };
	h.sourceName = 'Madres 1';
	h.batches = [];
});

const readDest = (context: ReadRecord = {}, rows?: ReadRecord[]) =>
	read(
		'DEST-01',
		Dest01ScanAdapter as never,
		{ lote_destete: 'Destete Ñandú', fecha_destete: '19/12/2026', tipo_destete: 'tradicional', ...context },
		rows ?? [
			{ caravana: 'C1', caravana_madre: 'M1', peso: '180,5 kg', cs_nueva: '-', observations: 'ok' },
			{ caravana: 'C2', peso: '' },
			{ caravana: 'C3', peso: '170' }
		]
	);

it('DEST-01: one weaning batch for every calf', async () => {
	readDest();
	const { updateRow, setTarget, setWeighingIncident, addRow } = state();
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "Completá el lote de destete nuevo: nombre y manejo (corral o pastura)",
		  ],
		  "validRowsCount": 3,
		  "warnings": [],
		}
	`);
	setTarget({ mode: 'new', batchId: null, name: ' Destete Ñandú ', isConfined: true, touched: true });
	updateRow(state().rows[1].id, 'no_pesado', 'X');
	setWeighingIncident({ reason: 'SCALE' });
	addRow();
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [],
		  "validRowsCount": 3,
		  "warnings": [],
		}
	`);
	h.weaningOrder = { code: 'DS-1', order: { id: 8, code: 'DS-1', is_open: true }, notFound: false };
	h.post.mockResolvedValueOnce({ data: { data: { weaned: 3 } } });
	await save();

	expect(h.post.mock.calls).toMatchInlineSnapshot(`
		[
		  [
		    "/work-templates/dest-01/process",
		    {
		      "destination_mode": "single",
		      "destinations": [
		        {
		          "key": "DESTETE NANDU",
		          "new_batch": {
		            "is_confined": true,
		            "name": "Destete Ñandú",
		          },
		          "target_batch_id": null,
		        },
		      ],
		      "fecha_destete": "2026-12-19",
		      "lote_origen": "Madres 1",
		      "observaciones": null,
		      "orden_destete": null,
		      "responsable": null,
		      "rows": [
		        {
		          "caravana": "C1",
		          "caravana_madre": "M1",
		          "cs_nueva": null,
		          "destination_key": "",
		          "manejo": null,
		          "no_pesado": false,
		          "observations": "ok",
		          "peso": "180.5",
		        },
		        {
		          "caravana": "C2",
		          "caravana_madre": null,
		          "cs_nueva": null,
		          "destination_key": "",
		          "manejo": null,
		          "no_pesado": true,
		          "observations": null,
		          "peso": null,
		        },
		        {
		          "caravana": "C3",
		          "caravana_madre": null,
		          "cs_nueva": null,
		          "destination_key": "",
		          "manejo": null,
		          "no_pesado": false,
		          "observations": null,
		          "peso": "170",
		        },
		        {
		          "caravana": "",
		          "caravana_madre": null,
		          "cs_nueva": null,
		          "destination_key": "",
		          "manejo": null,
		          "no_pesado": false,
		          "observations": null,
		          "peso": null,
		        },
		      ],
		      "sistema_manejo": null,
		      "tipo_destete": "TRADICIONAL",
		      "weaning_order_id": 8,
		      "weighing_incident": {
		        "reason": "SCALE",
		      },
		    },
		  ],
		]
	`);
	expect([ended(), part('Repair').open, invalidated()]).toMatchInlineSnapshot(`
		[
		  [
		    null,
		    true,
		    {
		      "weaned": 3,
		    },
		    false,
		  ],
		  false,
		  [
		    "births-history",
		    "caravans",
		    "batches",
		    "weaning-orders",
		    "milestone-weighings",
		  ],
		]
	`);

	setTarget({ mode: 'existing', batchId: 12, name: '', isConfined: null, touched: true });
	h.post.mockResolvedValueOnce({ data: { data: {} } });
	await save();
	setTarget({ mode: 'stay', batchId: null, name: 'Madres 1', isConfined: false, touched: true });
	h.post.mockResolvedValueOnce({ data: { data: {} } });
	await save();
	expect(h.post.mock.calls.slice(1).map(([, body]) => body.destinations)).toMatchInlineSnapshot(`
		[
		  [
		    {
		      "key": "DESTETE",
		      "new_batch": null,
		      "target_batch_id": 12,
		    },
		  ],
		  [
		    {
		      "key": "MADRES 1",
		      "new_batch": null,
		      "stays_in_place": true,
		      "target_batch_id": null,
		    },
		  ],
		]
	`);
});

it('DEST-01: a batch written on each row', async () => {
	readDest({ lote_destete: '— por animal —', orden_destete: ' DS-9 ', sistema_manejo: 'corral' }, [
		{ caravana: 'C1', lote_destino: 'Ñandú  1', manejo: 'c' },
		{ caravana: 'C2', lote_destino: 'nandu 1' },
		{ caravana: 'C3' },
		{ caravana: 'C4', lote_destino: 'Otro' }
	]);
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "1 cría(s) sin lote de destete: completalo en su fila",
		    "Resolvé 2 lote(s) de destete: existente, o nuevo con su manejo",
		  ],
		  "validRowsCount": 4,
		  "warnings": [],
		}
	`);
	state().setPerAnimalTarget('NANDU 1', { mode: 'new', batchId: null, name: 'Ñandú 1', isConfined: false });
	h.post.mockResolvedValueOnce({ data: { data: {} } });
	await save();
	const { destinations, rows, orden_destete, sistema_manejo } = h.post.mock.calls[0][1];
	expect({ destinations, rows, orden_destete, sistema_manejo }).toMatchInlineSnapshot(`
		{
		  "destinations": [
		    {
		      "key": "NANDU 1",
		      "new_batch": {
		        "is_confined": false,
		        "name": "Ñandú 1",
		      },
		      "target_batch_id": null,
		    },
		  ],
		  "orden_destete": "DS-9",
		  "rows": [
		    {
		      "caravana": "C1",
		      "caravana_madre": null,
		      "cs_nueva": null,
		      "destination_key": "NANDU 1",
		      "manejo": "C",
		      "no_pesado": false,
		      "observations": null,
		      "peso": null,
		    },
		    {
		      "caravana": "C2",
		      "caravana_madre": null,
		      "cs_nueva": null,
		      "destination_key": "NANDU 1",
		      "manejo": null,
		      "no_pesado": false,
		      "observations": null,
		      "peso": null,
		    },
		    {
		      "caravana": "C3",
		      "caravana_madre": null,
		      "cs_nueva": null,
		      "destination_key": "",
		      "manejo": null,
		      "no_pesado": false,
		      "observations": null,
		      "peso": null,
		    },
		    {
		      "caravana": "C4",
		      "caravana_madre": null,
		      "cs_nueva": null,
		      "destination_key": "OTRO",
		      "manejo": null,
		      "no_pesado": false,
		      "observations": null,
		      "peso": null,
		    },
		  ],
		  "sistema_manejo": "CORRAL",
		}
	`);
});

it('DEST-01: what stops or warns before sending', () => {
	readDest({ tipo_destete: 'precoz, tradicional', hoja_numero: 2, hoja_total: 3 }, [
		{ caravana: 'C1', peso: '180' },
		{ caravana: 'c1', peso: '0' },
		{ caravana: 'C3', peso: 'abc' },
		{ caravana: 'C4', peso: '182' },
		{ caravana: 'C5', peso: '1850' }
	]);
	state().setMetadataField('fecha_destete', '');
	h.weaningOrder = { code: 'DS-9', order: null, notFound: true };
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "La orden DS-9 no existe: corregí el código o borralo",
		    "Completá el lote de destete nuevo: nombre y manejo (corral o pastura)",
		    "El tipo de destete leído no es uno solo: elegí uno o dejalo vacío",
		    "Fecha de destete requerida",
		    "1 peso(s) que no son un número",
		    "1 peso(s) en cero o negativos: corríjalos o déjelos vacíos",
		  ],
		  "validRowsCount": 5,
		  "warnings": [
		    "Caravanas duplicadas: C1",
		    "1 peso(s) muy lejos del resto de la tropa: revíselos en la tabla",
		    "Faltan hojas: 1, 3",
		  ],
		}
	`);
	state().setTarget({ mode: 'existing', batchId: null, name: '', isConfined: null, touched: true });
	h.weaningOrder = {
		code: 'DS-9',
		order: { code: 'DS-9', is_open: false, status_label: 'Anulada' },
		notFound: false
	};
	expect(checks().errors.slice(0, 2)).toMatchInlineSnapshot(`
		[
		  "La orden DS-9 está anulada: no admite más destetes",
		  "Elegí el lote de destete existente",
		]
	`);
	readDest({}, []);
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "La orden DS-9 está anulada: no admite más destetes",
		    "Completá el lote de destete nuevo: nombre y manejo (corral o pastura)",
		    "Sin crías registradas en la planilla",
		  ],
		  "validRowsCount": 0,
		  "warnings": [],
		}
	`);
});

it('DEST-01: a refused sheet goes to the repair screen, and an edited row drops its errors', async () => {
	readDest();
	h.post.mockRejectedValueOnce(
		refused({
			message: 'Hay errores.',
			header_errors: [{ field: 'lote_origen', code: 'X', message: 'Origen' }],
			row_errors: [
				{ row_index: 1, caravana: 'C2', errors: [{ code: 'NO', message: 'No está' }] },
				{ row_index: 9, caravana: '?', errors: [{ code: 'NO', message: 'Fuera' }] }
			]
		})
	);
	await save();
	const repair = () => part('Repair').repair as { rowErrorsById: object; editedRowIds: Set<string> } & ReadRecord;
	const second = state().rows[1].id;
	expect([repair().message, repair().headerErrors, repair().rowErrorsById]).toEqual([
		'Hay errores.',
		[{ field: 'lote_origen', code: 'X', message: 'Origen' }],
		{ [second]: [{ code: 'NO', message: 'No está' }] }
	]);
	expect([ended(), part('Repair').open, invalidated()]).toEqual([[null, false, null, false], true, []]);
	const said = () =>
		review()
			.issues.map((issue) => JSON.stringify(issue))
			.join();
	expect(said()).toContain('No está');
	(part('Repair').onRowChange as Fn)(second, 'caravana', 'C22');
	expect([said().includes('No está'), [...repair().editedRowIds]]).toEqual([false, [second]]);

	h.post.mockRejectedValueOnce(
		refused({
			errors: { target_batch_id: ['a'], new_batch_name: ['b'], 'destinations.0.key': ['c'], fecha_destete: [] }
		})
	);
	await save();
	expect([repair().message, repair().headerErrors, repair().rowErrorsById]).toMatchInlineSnapshot(`
		[
		  "La planilla tiene errores. Corríjalos antes de confirmar.",
		  [
		    {
		      "code": "INVALID_FIELD",
		      "field": "lote_destete",
		      "message": "a",
		    },
		    {
		      "code": "INVALID_FIELD",
		      "field": "lote_destete",
		      "message": "b",
		    },
		    {
		      "code": "INVALID_FIELD",
		      "field": "lote_destete",
		      "message": "c",
		    },
		    {
		      "code": "INVALID_FIELD",
		      "field": "fecha_destete",
		      "message": "Dato inválido.",
		    },
		  ],
		  {},
		]
	`);
	h.post.mockRejectedValueOnce(refused({ message: 'Ya destetada.' }));
	await save();
	expect(repair().headerErrors).toMatchInlineSnapshot(`
		[
		  {
		    "code": "DOMAIN_ERROR",
		    "field": "general",
		    "message": "Ya destetada.",
		  },
		]
	`);
	h.post.mockRejectedValueOnce(refused({}));
	await save();
	expect([repair().message, repair().headerErrors]).toMatchInlineSnapshot(`
		[
		  "La planilla tiene errores. Corríjalos antes de confirmar.",
		  [
		    {
		      "code": "DOMAIN_ERROR",
		      "field": "general",
		      "message": "La planilla fue rechazada.",
		    },
		  ],
		]
	`);

	for (const [failure, message] of FAILURES) {
		h.post.mockRejectedValueOnce(failure);
		await save();
		expect([ended(), part('Repair').open]).toEqual([[message, false, null, false], true]);
	}
	h.post.mockResolvedValueOnce({ data: { data: { weaned: 1 } } });
	await save();
	expect([part('Repair').open, part('Repair').repair]).toEqual([false, null]);
});

const readPar = (context: ReadRecord = {}) =>
	read('PAR-01', Par01ScanAdapter as never, { lote: 'Madres', fecha_recorrida: '18/12/2026', ...context }, [
		{
			caravana_madre: 'M1',
			resultado: 'V',
			caravana_cria: 'K1',
			sexo: 'M',
			peso: '32,5',
			fecha_nacimiento: '17/12/26'
		},
		{ caravana_madre: 'M2', resultado: 'N', fuera_de_orden: 'x' },
		{ caravana_madre: 'M3' }
	]);

it('PAR-01: confirms the calvings, without the blank rows', async () => {
	readPar();
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "1 vientre(s) con resultado y sin fecha",
		  ],
		  "validRowsCount": 2,
		  "warnings": [
		    "La planilla no trae número de orden de parición: obtené la orden o se creará una al confirmar",
		  ],
		}
	`);
	state().addRow();
	state().updateRow(state().rows[0].id, 'father_id', '44');
	state().updateRow(state().rows[0].id, 'dientes', '');
	state().updateRow(state().rows[1].id, 'no_pesado', 'X');
	state().setWeighingIncident({ reason: 'SCALE' });
	h.birthOrder = { code: 'OP-1', order: { id: 6, code: 'OP-1', is_open: true }, notFound: false };
	h.post.mockResolvedValueOnce({ data: { data: { births: 1 } } });
	await save();
	expect(h.post.mock.calls).toMatchInlineSnapshot(`
		[
		  [
		    "/work-templates/par-01/process",
		    {
		      "birth_order_id": 6,
		      "fecha_recorrida": "2026-12-18",
		      "lote": "Madres",
		      "observaciones": null,
		      "orden_paricion": null,
		      "responsable": null,
		      "rows": [
		        {
		          "caravana_cria": "K1",
		          "caravana_madre": "M1",
		          "dientes": 0,
		          "father_id": 44,
		          "fecha_nacimiento": "2026-12-17",
		          "fuera_de_orden": false,
		          "no_pesado": false,
		          "observations": null,
		          "pelaje": null,
		          "peso": "32.5",
		          "raza": null,
		          "resultado": "V",
		          "sexo": "M",
		        },
		        {
		          "caravana_cria": null,
		          "caravana_madre": "M2",
		          "dientes": 0,
		          "father_id": null,
		          "fecha_nacimiento": null,
		          "fuera_de_orden": true,
		          "no_pesado": true,
		          "observations": null,
		          "pelaje": null,
		          "peso": null,
		          "raza": null,
		          "resultado": "N",
		          "sexo": null,
		        },
		        {
		          "caravana_cria": null,
		          "caravana_madre": "M3",
		          "dientes": 0,
		          "father_id": null,
		          "fecha_nacimiento": null,
		          "fuera_de_orden": false,
		          "no_pesado": false,
		          "observations": null,
		          "pelaje": null,
		          "peso": null,
		          "raza": null,
		          "resultado": null,
		          "sexo": null,
		        },
		      ],
		      "weighing_incident": {
		        "reason": "SCALE",
		      },
		    },
		  ],
		]
	`);
	expect([ended(), invalidated()]).toMatchInlineSnapshot(`
		[
		  [
		    null,
		    true,
		    {
		      "births": 1,
		    },
		    false,
		  ],
		  [
		    "birth-orders",
		    "caravans",
		    "batches",
		    "births-history",
		    "paternity",
		    "milestone-weighings",
		  ],
		]
	`);
});

it('PAR-01: what stops or warns before sending', () => {
	readPar({ hoja_numero: 1, hoja_total: 2 });
	h.birthOrder = { code: 'OP-9', order: null, notFound: true };
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "La orden OP-9 no existe: corregí el código o borralo",
		    "1 vientre(s) con resultado y sin fecha",
		  ],
		  "validRowsCount": 2,
		  "warnings": [
		    "Faltan hojas: 2",
		  ],
		}
	`);
	h.birthOrder = { code: 'OP-9', order: { code: 'OP-9', is_open: false, status_label: 'Cerrada' }, notFound: false };
	state().updateRow(state().rows[0].id, 'resultado', '');
	state().updateRow(state().rows[1].id, 'resultado', '');
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "La orden OP-9 está cerrada: no admite más partos",
		    "Ningún vientre tiene resultado marcado",
		  ],
		  "validRowsCount": 0,
		  "warnings": [
		    "Faltan hojas: 2",
		  ],
		}
	`);
});

it('PAR-01: a refusal marks the cells, of the rows that were sent', async () => {
	readPar();
	state().updateRow(state().rows[0].id, 'caravana_madre', '');
	['resultado', 'caravana_cria', 'sexo', 'peso', 'fecha_nacimiento'].forEach((field) =>
		state().updateRow(state().rows[0].id, field, '')
	);
	const problems = () => part('Workspace').problems;
	h.post.mockRejectedValueOnce(
		refused({
			header_errors: [{ field: 'lote', code: 'L', message: 'Lote' }],
			row_errors: [
				{ row_index: 0, errors: [{ code: 'E', message: 'Vacía', field: 'resultado' }] },
				{ row_index: 7, errors: [] }
			],
			errors: { 'rows.0.peso': ['Peso inválido.'] }
		})
	);
	await save();
	expect(h.post.mock.calls[0][1].rows).toHaveLength(2);
	expect(problems()).toEqual({
		header: [
			{ field: 'lote', code: 'L', message: 'Lote' },
			{ field: 'rows', code: 'SHAPE', message: 'Peso inválido.' }
		],
		byRowId: { [state().rows[1].id]: [{ code: 'E', message: 'Vacía', field: 'resultado' }] }
	});
	expect([ended(), review().issues.length]).toMatchInlineSnapshot(`
		[
		  [
		    null,
		    false,
		    null,
		    false,
		  ],
		  5,
		]
	`);

	h.post.mockRejectedValueOnce(refused({ message: 'Orden cerrada.' }));
	await save();
	expect(problems()).toMatchInlineSnapshot(`
		{
		  "byRowId": {},
		  "header": [
		    {
		      "code": "INVALID",
		      "field": "rows",
		      "message": "Orden cerrada.",
		    },
		  ],
		}
	`);
	h.post.mockRejectedValueOnce(refused({}));
	await save();
	expect(problems()).toMatchInlineSnapshot(`
		{
		  "byRowId": {},
		  "header": [
		    {
		      "code": "INVALID",
		      "field": "rows",
		      "message": "La planilla tiene errores.",
		    },
		  ],
		}
	`);

	for (const [failure, message] of FAILURES) {
		h.post.mockRejectedValueOnce(failure);
		await save();
		expect(ended()).toEqual([message, false, null, false]);
	}
});

it('PAR-01: obtains the order of a sheet without one', async () => {
	readPar();
	const obtain = async () => {
		(part('Workspace').onObtainOrder as Fn)();
		expect(review().isBusy).toBe(true);
		await settle();
		await settle();

		return [review().isBusy, session.errorMessage];
	};
	h.post.mockResolvedValueOnce({ data: { data: { id: 6, code: 'OP-6' } } });
	expect(await obtain()).toEqual([false, null]);
	expect((state().metadata as unknown as ReadRecord).orden_paricion).toBe('OP-6');
	expect([h.post.mock.calls[0][0], h.post.mock.calls[0][1].birth_order_id, invalidated()]).toEqual([
		'/work-templates/par-01/order',
		null,
		['birth-orders']
	]);
	expect(h.post.mock.calls[0][1].weighing_incident).toBeNull();

	h.post.mockRejectedValueOnce(refused({ message: 'Sin servicio.' }));
	expect(await obtain()).toEqual([false, null]);
	expect(part('Workspace').problems).toEqual({
		header: [{ field: 'rows', code: 'INVALID', message: 'Sin servicio.' }],
		byRowId: {}
	});
	h.post.mockRejectedValueOnce(refused({ message: 'Sin permiso.' }, 403));
	expect(await obtain()).toEqual([false, 'Sin permiso.']);
	h.post.mockRejectedValueOnce({});
	expect(await obtain()).toEqual([false, 'No se pudo generar la orden de parición.']);
});

const readLser = (context: ReadRecord = {}) =>
	read(
		'LSER-01',
		Lser01ScanAdapter as never,
		{
			service_order_id: '15',
			orden: 'SE-15',
			start_date: '18/12/2026',
			potrero_id: '4',
			toros: 'T1, T2;\nT3',
			...context
		},
		[
			{ caravana: 'V1', lote_id: '7', observations: ' flaca ' },
			{ caravana: 'V2', lote_id: 'rodeo uno' },
			{ caravana: 'V3', lote_id: '??' },
			{ caravana: ' ' }
		]
	);

it('LSER-01: starts the planned service with what the sheet says', async () => {
	h.batches = [{ id: 9, name: 'Rodeo Uno' }];
	readLser();
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "Lote ilegible en V3: elegí el lote de la orden",
		  ],
		  "validRowsCount": 3,
		  "warnings": [],
		}
	`);
	(part('Header').onChange as Fn)('toros', ['T1', ' ', 'T2 ']);
	(part('Header').onChange as Fn)('responsable', ' Ana ');
	h.post.mockResolvedValueOnce({ data: { data: { service_order_id: 15 } } });
	await save();
	expect(h.post.mock.calls).toMatchInlineSnapshot(`
		[
		  [
		    "/work-templates/lser-01/process",
		    {
		      "observaciones": null,
		      "paddock_id": 4,
		      "responsable": "Ana",
		      "rows": [
		        {
		          "caravana": "V1",
		          "lote_id": 7,
		          "observations": "flaca",
		        },
		        {
		          "caravana": "V2",
		          "lote_id": 9,
		          "observations": null,
		        },
		        {
		          "caravana": "V3",
		          "lote_id": null,
		          "observations": null,
		        },
		      ],
		      "service_order_id": 15,
		      "start_date": "2026-12-18",
		      "toros": [
		        "T1",
		        "T2",
		      ],
		    },
		  ],
		]
	`);
	expect([ended(), part('Repair').open, invalidated()]).toMatchInlineSnapshot(`
		[
		  [
		    null,
		    true,
		    {
		      "service_order_id": 15,
		    },
		    false,
		  ],
		  false,
		  [],
		]
	`);

	h.batches = [];
	readLser({ service_order_id: 'x', toros: '', potrero_id: '-1' });
	(part('Header').onChange as Fn)('start_date', '');
	(part('Table').onRowChange as Fn)(1, 'caravana', 'v1');
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "Elegí la orden de servicio planificada de la planilla",
		    "Anotá los toros que salieron",
		    "Fecha de salida de los toros requerida",
		    "Lote ilegible en v1, V3: elegí el lote de la orden",
		  ],
		  "validRowsCount": 3,
		  "warnings": [
		    "Caravanas duplicadas: V1",
		  ],
		}
	`);
	[2, 1, 0].forEach((index) => (part('Table').onDeleteRow as Fn)(index));
	expect(checks().errors.at(-1)).toBe('Sin vientres registrados en la planilla');
});

it('LSER-01: a refused sheet goes to the repair screen', async () => {
	readLser();
	h.post.mockRejectedValueOnce(
		refused({
			message: 'Hay errores.',
			row_errors: [
				{ row_index: 1, caravana: 'V2', errors: [{ code: 'NO', message: 'Preñada' }] },
				{ row_index: 9, caravana: '?', errors: [] }
			]
		})
	);
	await save();
	const repair = () => part('Repair').repair as ReadRecord;
	expect([repair(), part('Repair').open, part('Table').rowErrorsById]).toMatchInlineSnapshot(`
		[
		  {
		    "editedRowIds": Set {},
		    "headerErrors": [],
		    "message": "Hay errores.",
		    "rowErrorsById": {
		      "2": [
		        {
		          "code": "NO",
		          "message": "Preñada",
		        },
		      ],
		    },
		  },
		  true,
		  {
		    "2": [
		      {
		        "code": "NO",
		        "message": "Preñada",
		      },
		    ],
		  },
		]
	`);
	(part('Table').onRowChange as Fn)(1, 'caravana', 'V22');
	expect([...repair().editedRowIds]).toEqual(['2']);

	h.post.mockRejectedValueOnce(refused({ errors: { toros: ['Falta el toro.'], start_date: [] } }));
	await save();
	expect(repair()).toMatchInlineSnapshot(`
		{
		  "editedRowIds": Set {},
		  "headerErrors": [
		    {
		      "code": "INVALID_FIELD",
		      "field": "toros",
		      "message": "Falta el toro.",
		    },
		    {
		      "code": "INVALID_FIELD",
		      "field": "start_date",
		      "message": "Dato inválido.",
		    },
		  ],
		  "message": "La planilla tiene errores. Corríjalos antes de confirmar.",
		  "rowErrorsById": {},
		}
	`);
	h.post.mockRejectedValueOnce(refused({}));
	await save();
	expect(repair()).toMatchInlineSnapshot(`
		{
		  "editedRowIds": Set {},
		  "headerErrors": [
		    {
		      "code": "DOMAIN_ERROR",
		      "field": "general",
		      "message": "La planilla fue rechazada.",
		    },
		  ],
		  "message": "La planilla tiene errores. Corríjalos antes de confirmar.",
		  "rowErrorsById": {},
		}
	`);

	for (const [failure, message] of FAILURES) {
		h.post.mockRejectedValueOnce(failure);
		await save();
		expect(ended()).toEqual([message, false, null, false]);
	}
});

it('ING-01: checks and enters the troop; other sheets are never saved here', async () => {
	const readIng = (code: string) =>
		read(code, Ing01ScanAdapter as never, { lote: 'Compra', actividad: 'Cría', fecha: '18/12/2026', cuit: '30' }, [
			{ caravana: ' A1 ', category: ' Vaca ', sex: 'H', teeth: '4', weight: '350.5' },
			{ caravana: 'a1', entry_weight: '0', observations: ' x ' },
			{ caravana: '' }
		]);
	readIng('ING-01');
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "1 animal(es) sin caravana/TAG",
		  ],
		  "validRowsCount": 2,
		  "warnings": [
		    "Caravanas duplicadas: A1",
		    "1 animal(es) con peso 0 kg",
		  ],
		}
	`);
	h.post.mockResolvedValueOnce({ data: { data: { count: 2 } } });
	await save();
	expect(h.post.mock.calls).toMatchInlineSnapshot(`
		[
		  [
		    "/work-templates/ing-01/process",
		    {
		      "activity": "Cría",
		      "batch_name": "Compra",
		      "caravans": [
		        {
		          "breed": null,
		          "caravana": "A1",
		          "category": "Vaca",
		          "entry_weight": 350.5,
		          "observations": null,
		          "sex": "H",
		          "teeth": 4,
		        },
		        {
		          "breed": null,
		          "caravana": "a1",
		          "category": null,
		          "entry_weight": 0,
		          "observations": "x",
		          "sex": "M",
		          "teeth": null,
		        },
		      ],
		      "entry_date": "2026-12-18",
		      "guia_dte": null,
		      "provider_cuit": "30",
		      "provider_renspa": null,
		    },
		  ],
		]
	`);
	expect(ended()).toEqual([null, true, { count: 2 }, false]);

	for (const [failure, message] of [
		...FAILURES,
		[refused({ message: 'CUIT inválido.' }), 'CUIT inválido.'] as const
	]) {
		h.post.mockRejectedValueOnce(failure);
		await save();
		expect(ended()[0]).toBe(message);
	}
	h.post.mockRejectedValueOnce({});
	await save();
	expect(ended()[0]).toBe('Error al persistir la transacción.');

	(part('Header').onChange as Fn)('batchName', ' ');
	[2, 1, 0].forEach((index) => (part('Table').onDeleteRow as Fn)(index));
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "Nombre de lote de destino requerido",
		    "Sin animales registrados en la planilla",
		  ],
		  "validRowsCount": 0,
		  "warnings": [],
		}
	`);

	const sent = h.post.mock.calls.length;
	expect(readIng('REP-01').canSave).toBe(false);
	await save();
	expect(h.post).toHaveBeenCalledTimes(sent);
});

it('TOR-01: checks and records the examination of the bulls', async () => {
	read('TOR-01', Tor01ScanAdapter as never, { veterinario: 'Paz', fecha: '18/12/2026' }, [
		{ caravana: 'T1', ce: '27', cc: '3', scrape_collected: 'SI' },
		{ caravana: 'T2', ce_cm: '36.5', serology_tube: 'S-9', verdict: 'R' },
		{ caravana: ' ' }
	]);
	(part('Table').onRowChange as Fn)(0, 'scrape_tube', ' ');
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "1 toro(s) sin identificación de caravana",
		  ],
		  "validRowsCount": 2,
		  "warnings": [
		    "1 toro(s) con CE < 28 cm (umbral mínimo Carrillo)",
		    "1 muestra(s) de raspaje sin N° de tubo",
		  ],
		}
	`);
	h.post.mockResolvedValueOnce({ data: { data: { evaluated: 2 } } });
	await save();
	expect(h.post.mock.calls).toMatchInlineSnapshot(`
		[
		  [
		    "/work-templates/tor-01/process",
		    {
		      "evaluation_date": "2026-12-18",
		      "rows": [
		        {
		          "aplomos": "Correctos",
		          "bcs": 3,
		          "caravana": "T1",
		          "ce_cm": 27,
		          "libido": "MEDIA",
		          "observations": null,
		          "physical_verdict": "A",
		          "scrape_collected": true,
		          "scrape_tube": "",
		          "serology_collected": false,
		          "serology_tube": null,
		        },
		        {
		          "aplomos": "Correctos",
		          "bcs": null,
		          "caravana": "T2",
		          "ce_cm": 36.5,
		          "libido": "MEDIA",
		          "observations": null,
		          "physical_verdict": "R",
		          "scrape_collected": false,
		          "scrape_tube": null,
		          "serology_collected": true,
		          "serology_tube": "S-9",
		        },
		      ],
		      "sample_round": 1,
		      "veterinarian_license": null,
		      "veterinarian_name": "Paz",
		    },
		  ],
		]
	`);
	expect(ended()).toEqual([null, true, { evaluated: 2 }, false]);

	(part('Table').onRowChange as Fn)(0, 'scrape_tube', '');
	(part('Table').onBulkScrape as Fn)();
	(part('Table').onBulkSerology as Fn)();
	expect(
		(part('Table').rows as ReadRecord[]).map((r) => [
			r.scrape_collected,
			r.scrape_tube,
			r.serology_collected,
			r.serology_tube
		])
	).toMatchInlineSnapshot(`
		[
		  [
		    true,
		    "R-01",
		    true,
		    "S-01",
		  ],
		  [
		    true,
		    "R-02",
		    true,
		    "S-9",
		  ],
		  [
		    true,
		    "R-03",
		    true,
		    "S-03",
		  ],
		]
	`);

	h.post.mockRejectedValueOnce(refused({ message: 'Veterinario desconocido.' }));
	await save();
	expect(ended()[0]).toBe('Veterinario desconocido.');
	h.post.mockRejectedValueOnce({});
	await save();
	expect(ended()[0]).toBe('Error al persistir la planilla andrológica TOR-01.');
	[2, 1, 0].forEach((index) => (part('Table').onDeleteRow as Fn)(index));
	expect(checks()).toMatchInlineSnapshot(`
		{
		  "errors": [
		    "Sin toros registrados en la planilla",
		  ],
		  "validRowsCount": 0,
		  "warnings": [],
		}
	`);
});
