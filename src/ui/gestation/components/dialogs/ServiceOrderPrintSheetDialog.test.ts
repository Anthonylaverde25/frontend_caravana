/* Characterization of sending the sheet of a service order by WhatsApp. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ post: vi.fn(), open: vi.fn(), toast: vi.fn(), batch: null as object | null }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');
	const hooks = { ...reactHooks, useRef: () => ({ current: 'hoja' }) };

	return { ...actual, ...hooks, default: { ...actual.default, ...hooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(vi.fn()));
vi.mock('html2pdf.js', () => ({
	default: () => ({ set: () => ({ from: () => ({ outputPdf: async () => new Blob(['pdf']) }) }) })
}));
vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }));
vi.mock('sonner', () => ({
	toast: {
		info: (text: string) => h.toast('info', text),
		success: (text: string) => h.toast('success', text),
		error: (text: string) => h.toast('error', text)
	}
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/components/print-sheet/PrintSheetTheme', () => ({ default: 'Theme' }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1, companies: [] }) }));
vi.mock('@/features/batches/hooks/useBatch', () => ({ useBatch: () => ({ data: h.batch, isLoading: false }) }));
vi.mock('@/features/partners/hooks/useFarms', () => ({
	useFarms: () => ({ data: [{ id: 2, name: 'La Loma' }], isLoading: false })
}));
vi.mock('@/features/partners/hooks/usePartners', () => ({ usePartners: () => ({ data: [], isLoading: false }) }));
vi.mock('@/ui/work-templates/templates/mon01', () => ({ TemplateMON01: 'Sheet' }));

import { nodesOf, render, settle, textOf, unmount } from '@/utils/testing/hookHarness';
import ServiceOrderPrintSheetDialog from './ServiceOrderPrintSheetDialog';

const caravans = [
	{ id: 1, identification: 'T-1', breed: 'Angus' },
	{ id: 2, identification: 'T-2', breed: null },
	{ id: 11, identification: 'V-1' },
	{ id: 12, identification: 'V-2' }
];
const order = {
	id: 7,
	code: 'SO-7',
	status: 'APPROVED',
	service_type: 'multi',
	is_controlled_service: true,
	batch_name: 'Vientres',
	batches: [{ batch_id: 4 }],
	male_caravan_ids: [1, 2],
	female_caravan_ids: [11, 12, 99],
	female_sire_assignments: [
		{ female_caravan_id: 11, assigned_male_caravan_id: 1 },
		{ female_caravan_id: 12, assigned_male_caravan_id: 1 },
		{ female_caravan_id: 99, assigned_male_caravan_id: 2 }
	],
	planned_start_date: '2026-12-20',
	observations: 'Ojo con el alambrado'
};
const share = async (over: object = {}) => {
	unmount();
	const draw = () =>
		nodesOf(
			render(() =>
				(ServiceOrderPrintSheetDialog as (p: object) => unknown)({
					open: true,
					onClose: vi.fn(),
					order: { ...order, ...over },
					caravans
				})
			)
		);
	const button = draw().find((n) => 'onClick' in n.props && textOf(n.props.children) === 'Enviar a WhatsApp')!;
	(button.props.onClick as () => void)();
	await settle();
	await settle();
	const [url] = (h.open.mock.lastCall ?? ['']) as [string];

	return { url, text: decodeURIComponent(url.split('&text=')[1] ?? ''), toasts: h.toast.mock.calls.splice(0) };
};

beforeEach(() => {
	vi.resetAllMocks();
	h.batch = { farm_id: 2 };
	vi.stubGlobal('window', { open: h.open });
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
	h.post.mockResolvedValue({ data: { url: 'https://x/so-7.pdf' } });
});

it('uploads the PDF and writes the whole message', async () => {
	const { url, text, toasts } = await share();
	const [path, form, options] = h.post.mock.calls[0];
	expect([path, ((form as FormData).get('pdf') as File).name, options]).toEqual([
		'/service-orders/7/upload-pdf',
		'Orden_Servicio_SO-7.pdf',
		{ headers: { 'Content-Type': 'multipart/form-data' } }
	]);
	expect(url.startsWith('https://api.whatsapp.com/send?phone=')).toBe(true);
	expect(h.open.mock.lastCall![1]).toBe('_blank');
	expect(text).toBe(
		[
			'*ORDEN DE TRABAJO REPRODUCTIVO* 🐮📋',
			'',
			'Hola! Te comparto las indicaciones para iniciar las tareas de servicio reproductivo en el campo.',
			'',
			'🔹 *Detalles del Servicio:*',
			'• *Código:* `SO-7`',
			'• *Lote de Trabajo:* Vientres (La Loma)',
			'• *Modalidad:* Multi-Toro (Servicio Controlado)',
			'• *Fecha Programada:* 2026-12-20',
			'• *Estado:* APROBADA',
			'',
			'🐂 *Reproductores (Toros) a Asignar:*',
			'(Debes ingresar estos toros al lote de vientres)',
			'• *T-1* (Angus)',
			'• *T-2* (Sin Raza)',
			'',
			'🐄 *Vientres en Servicio:*',
			'• Cantidad: *3 animales* (vacías/aptas)',
			'🎯 *Distribución del Servicio Controlado:*',
			'• *Toro T-1* → vientres: V-1, V-2',
			'',
			'• Caravanas a Controlar: `V-1`, `V-2`',
			'',
			'📄 *Planilla de Campo / PDF:*',
			'Puedes descargar, revisar e imprimir la planilla oficial aquí:',
			'🔗 https://x/so-7.pdf',
			'',
			'⚠️ *Observaciones:*',
			'_Ojo con el alambrado_',
			'',
			'_Por favor, confirma la recepción de esta orden y el inicio de las tareas en campo._'
		].join('\n')
	);
	expect(toasts).toEqual([
		['info', 'Generando y preparando el PDF de la orden...'],
		['success', 'Redirigiendo a WhatsApp...']
	]);
});

it('names each kind of service and status, and what is not assigned', async () => {
	const line = async (over: object, label: string) => {
		const { text } = await share(over);

		return text.split('\n').find((row) => row.startsWith(`• *${label}:*`));
	};
	expect(await line({ service_type: undefined }, 'Modalidad')).toBe('• *Modalidad:* Toro Único');
	expect(await line({ service_type: 'single' }, 'Modalidad')).toBe('• *Modalidad:* Toro Único');
	expect(await line({ service_type: 'rotation' }, 'Modalidad')).toBe('• *Modalidad:* Rotativo Colectivo');
	expect(await line({ is_controlled_service: false }, 'Modalidad')).toBe('• *Modalidad:* Multi-Toro (Colectivo)');

	for (const [status, label] of [
		['PLANNED', 'PLANIFICADA'],
		['draft', 'BORRADOR'],
		['SUCCESS', 'COMPLETADA'],
		['REJECTED', 'RECHAZADA'],
		['CANCELLED', 'CANCELADA'],
		['OTRO', 'OTRO'],
		[undefined, '']
	])
		expect(await line({ status }, 'Estado')).toBe(`• *Estado:* ${label}`);

	h.batch = { farm_name: 'El Bajo' };
	const { text } = await share({ male_caravan_ids: [], female_caravan_ids: [], observations: '' });
	expect(text).toContain('Vientres (El Bajo)');
	expect(text).toContain('• _Ninguno asignado_');
	expect(text).toContain('• Caravanas a Controlar: _Ninguna asignada_');
	expect(text).not.toContain('Observaciones');
});

it('says that the PDF could not be uploaded, and opens nothing', async () => {
	h.post.mockRejectedValue(new Error('413'));
	const { url, toasts } = await share();
	expect([url, toasts[1]]).toEqual(['', ['error', 'Error al generar o subir el PDF de la orden']]);
});
