import type { AiChannelCode, AiWriteActionCode, AiWriteSubjectType } from '@/features/ai-activity/types';

export const CHANNELS: { value: AiChannelCode; label: string; icon: string }[] = [
	{ value: 'assistant', label: 'Asistente', icon: 'heroicons-outline:sparkles' },
	{ value: 'mcp', label: 'MCP', icon: 'heroicons-outline:link' },
	{ value: 'whatsapp', label: 'WhatsApp', icon: 'heroicons-outline:chat-bubble-left-right' }
];

export const channelIcon = (code: AiChannelCode): string =>
	CHANNELS.find((c) => c.value === code)?.icon ?? 'heroicons-outline:sparkles';

/** Every write an AI channel may perform, in the order a person thinks of them. */
export const ACTIONS: { value: AiWriteActionCode; label: string }[] = [
	{ value: 'weighing.record', label: 'Pesada' },
	{ value: 'category.change', label: 'Cambio de categoría' },
	{ value: 'death.record', label: 'Muerte' },
	{ value: 'service_order.bulls_withdraw', label: 'Retiro de toros' },
	{ value: 'tacto.diagnose', label: 'Tacto' },
	{ value: 'service_order.close', label: 'Cierre de orden de servicio' },
	{ value: 'birth.register', label: 'Parto' },
	{ value: 'calf.tag', label: 'Caravaneo de cría' },
	{ value: 'abortion.record', label: 'Aborto' },
	{ value: 'weaning.register', label: 'Destete' },
	{ value: 'weaning.execute', label: 'Destete con orden' },
	{ value: 'paddock.move', label: 'Cambio de potrero' },
	{ value: 'paddock.rotate', label: 'Rotación de potrero' },
	{ value: 'batch.weighing', label: 'Pesada de lote' },
	{ value: 'paddock.weighing', label: 'Pesada de potrero' },
	{ value: 'service_order.unplanned', label: 'Cruce registrado como servicio' },
	{ value: 'batch.breeding_step', label: 'Paso a Cría' },
	{ value: 'entry_dte.load', label: 'DTE de ingreso' },
	{ value: 'entry_dte.correct', label: 'Corrección de cabezas del DTE' },
	{ value: 'entry.receive', label: 'Recepción de hacienda' },
	{ value: 'entry.identify', label: 'Registro de caravanas de ingreso' },
	{ value: 'consumption.record', label: 'Consumo en lote' },
	{ value: 'task.create', label: 'Tarea creada' },
	{ value: 'task.update', label: 'Tarea editada' }
];

export const SUBJECT_TYPE_LABELS: Record<AiWriteSubjectType, string> = {
	caravan: 'Caravana',
	item_document: 'Comprobante de stock',
	service_order: 'Orden de servicio',
	entry_order: 'Orden de ingreso',
	task: 'Tarea',
	batch: 'Lote'
};

/** An ISO instant with its offset, shown in the viewer's local time: "16/11/2026" and "10:42". */
export function formatDateTime(value: string): { day: string; time: string } {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) return { day: value, time: '' };

	return {
		day: date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
		time: date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
	};
}

/** Readable names for the keys an AI write keeps in its details; unknown keys are shown as they come. */
const DETAIL_LABELS: Record<string, string> = {
	identification: 'Caravana',
	from_paddock: 'Potrero de origen',
	to_paddock: 'Potrero destino',
	heads: 'Cabezas',
	service: 'Servicio',
	weighing_date: 'Fecha de la pesada',
	new_weight: 'Peso nuevo (kg)',
	previous_weight: 'Peso anterior (kg)',
	previous_date: 'Fecha del peso anterior',
	delta_kg: 'Diferencia (kg)',
	daily_change_kg: 'Ganancia diaria (kg)',
	becomes_current: 'Queda como peso actual',
	warnings: 'Advertencias aceptadas',
	from_category_name: 'Categoría anterior',
	from_subcategory_name: 'Subcategoría anterior',
	to_category_name: 'Categoría nueva',
	to_subcategory_name: 'Subcategoría nueva',
	death_date: 'Fecha de muerte',
	cause_name: 'Causa',
	from_batch_name: 'Lote de origen',
	death_batch_name: 'Lote de destino',
	observations: 'Observaciones',
	number: 'Número',
	batch_name: 'Lote',
	warehouse_name: 'Almacén',
	occurred_at: 'Fecha',
	transfers: 'Transferencias previas',
	order_code: 'Orden',
	diagnosis_date: 'Fecha del tacto',
	verdict: 'Resultado',
	previous_verdict: 'Resultado anterior',
	correction_reason: 'Motivo de la corrección',
	conception_warning: 'Aviso',
	moved_female_ids: 'Vientres movidos',
	continuation_order_code: 'Orden de continuación',
	transfer_order_code: 'Orden de traslado',
	description: 'Texto',
	urgency: 'Urgencia',
	assignee: 'Responsable',
	scheduled_for: 'Programada para',
	dte_number: 'DTE',
	dte_date: 'Fecha del DTE',
	head_count: 'Cabezas',
	from_head_count: 'Cabezas antes',
	excess_reason: 'Motivo del sobrante',
	reason: 'Motivo',
	received_at: 'Fecha de recepción',
	received_head_count: 'Cabezas recibidas',
	declared_head_count: 'Cabezas del DTE',
	heads_by_batch: 'Cabezas por lote',
	destination_reason: 'Motivo del desvío'
};

/** Ids and internal codes stay out of the detail: the record is already linked. */
const HIDDEN_DETAILS = new Set(['caravan_id', 'identification', 'outcome', 'changed']);

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const numberFormat = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

const VALUE_LABELS: Record<string, string> = {
	PREGNANT: 'Preñada',
	EMPTY: 'Vacía',
	UNCHECKED: 'Sin tacto',
	not_urgent: 'No urgente',
	urgent: 'Urgente',
	very_urgent: 'Muy urgente'
};

function formatValue(value: unknown): string {
	if (value === null || value === undefined || value === '') return '—';

	if (typeof value === 'boolean') return value ? 'Sí' : 'No';

	if (typeof value === 'number') return numberFormat.format(value);

	if (typeof value === 'string' && ISO_DAY.test(value)) return value.split('-').reverse().join('/');

	if (Array.isArray(value)) {
		if (value.length === 0) return '—';

		return value
			.map((v) => (typeof v === 'object' ? Object.values(v as object).join(' · ') : String(v)))
			.join(', ');
	}

	if (typeof value === 'object') return Object.values(value as object).join(' · ');

	return VALUE_LABELS[String(value)] ?? String(value);
}

export function detailRows(details: Record<string, unknown> | null): { label: string; value: string }[] {
	if (!details) return [];

	// The database may reorder the keys: the known ones follow the order of DETAIL_LABELS, the rest go last.
	const order = Object.keys(DETAIL_LABELS);
	const rank = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length);

	return Object.entries(details)
		.filter(([key]) => !HIDDEN_DETAILS.has(key))
		.sort(([a], [b]) => rank(a) - rank(b))
		.map(([key, value]) => ({ label: DETAIL_LABELS[key] ?? key, value: formatValue(value) }));
}
