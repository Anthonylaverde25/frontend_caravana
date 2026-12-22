import type {
	CaravanDatasheet,
	DatasheetAnimal,
	DatasheetReproductionSection,
	DatasheetSireRef
} from '@/core/caravans/domain/entities/CaravanDatasheet';

export const EMPTY = '—';

const MOVEMENT_LABELS: Record<string, string> = {
	ORIGIN: 'Origen',
	ENTRY: 'Ingreso',
	EXIT: 'Egreso',
	TRANSFER: 'Traslado',
	SALE: 'Venta',
	TRANSFER_VOID: 'Traslado deshecho',
	SALE_VOID: 'Anulación de venta',
	DEATH: 'Muerte'
};

const WEIGHING_METHOD_LABELS: Record<string, string> = {
	INDIVIDUAL: 'Individual',
	AVERAGE: 'Promedio lote',
	PORTABLE_FIELD: 'Balanza portátil',
	ESTIMATED: 'Estimado'
};

const SHRUNK_LABELS: Record<string, string> = {
	FULL_WEIGHT: 'Peso lleno',
	SHRUNK_12H: 'Desbaste 12h',
	CALCULATED: 'Calculado'
};

const CASTRATION_METHOD_LABELS: Record<string, string> = {
	RUBBER_RING: 'Goma / elastrador',
	BURDIZZO: 'Burdizzo / pinza',
	SURGICAL: 'Quirúrgico',
	OTHER: 'Otro'
};

const DEHORNING_METHOD_LABELS: Record<string, string> = {
	CAUSTIC_PASTE: 'Pasta cáustica / desbotone',
	HOT_IRON: 'Termocauterio / hierro caliente',
	GUILLOTINE: 'Guillotina / descornadora',
	SAW_WIRE: 'Sierra / alambre obstétrico',
	SURGICAL: 'Quirúrgico',
	TIPPING: 'Despunte',
	OTHER: 'Otro'
};

export function slugifyTag(value: string): string {
	const clean = value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return clean || 'animal';
}

export function formatAnimalIdentifier(animal: DatasheetAnimal): string {
	return animal.identification || animal.label || String(animal.id);
}

export function datasheetFilename(datasheet: CaravanDatasheet, ext: 'pdf' | 'csv'): string {
	const tagSlug = slugifyTag(formatAnimalIdentifier(datasheet.animal));
	const datePart = (datasheet.generated_at || new Date().toISOString()).slice(0, 10);
	return `ficha-tecnica-${tagSlug}-${datePart}.${ext}`;
}

export function formatText(value: string | number | null | undefined): string {
	if (value === null || value === undefined || value === '') return EMPTY;

	return String(value);
}

export function formatSex(sex: string | null | undefined): string {
	if (sex === 'M') return 'Macho';

	if (sex === 'H') return 'Hembra';

	return formatText(sex);
}

export function formatDate(value: string | null | undefined): string {
	if (!value) return EMPTY;

	const [year, month, day] = value.slice(0, 10).split('-');
	return day && month && year ? `${day}/${month}/${year}` : value;
}

export function formatDateTime(value: string | null | undefined): string {
	if (!value) return EMPTY;

	const parsed = new Date(value);

	if (Number.isNaN(parsed.getTime())) return formatDate(value);

	return parsed.toLocaleString('es-AR', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	});
}

export function formatKg(value: number | null | undefined, digits = 1): string {
	if (value === null || value === undefined) return EMPTY;

	return `${value.toLocaleString('es-AR', { maximumFractionDigits: digits })} kg`;
}

export function formatSignedKg(value: number | null | undefined, digits = 1): string {
	if (value === null || value === undefined) return EMPTY;

	const prefix = value > 0 ? '+' : '';
	return `${prefix}${formatKg(value, digits)}`;
}

export function formatAnimalStatus(animal: DatasheetAnimal): string {
	if (animal.is_dead || animal.death) return 'Muerto';

	if (animal.exit) return 'Vendido';

	return animal.is_operational ? 'Activo' : 'No operativo';
}

export function formatProvenance(provenance: DatasheetAnimal['provenance']): string {
	if (!provenance) return EMPTY;

	if (typeof provenance === 'string') return provenance.trim() || EMPTY;

	if (Array.isArray(provenance)) return EMPTY;

	const str = (key: string): string | null => {
		const val = provenance[key];
		return typeof val === 'string' && val.trim().length > 0 ? val.trim() : null;
	};

	const parts = [
		str('origin_batch_name') ?? str('label') ?? str('name') ?? str('origin') ?? str('description'),
		str('auction_name'),
		str('dte_number') ? `DTE ${str('dte_number')}` : null,
		str('origin_renspa') ? `RENSPA ${str('origin_renspa')}` : null
	].filter((item): item is string => Boolean(item));

	return parts.length > 0 ? parts.join(' · ') : EMPTY;
}

export function formatCastration(castration: DatasheetAnimal['castration']): string {
	if (!castration) return EMPTY;

	const status = castration.status_label || castration.status || EMPTY;
	const method = castration.method ? (CASTRATION_METHOD_LABELS[castration.method] ?? castration.method) : null;
	const parts = [status, castration.date ? formatDate(castration.date) : null, method].filter(Boolean);
	return parts.join(' · ') || EMPTY;
}

export function formatDehorning(dehorning: DatasheetAnimal['dehorning']): string {
	if (!dehorning) return EMPTY;

	const status = dehorning.status_label || dehorning.status || EMPTY;
	const method =
		dehorning.method_label ||
		(dehorning.method ? (DEHORNING_METHOD_LABELS[dehorning.method] ?? dehorning.method) : null);
	const parts = [
		status,
		dehorning.date ? formatDate(dehorning.date) : null,
		method,
		dehorning.category_name || null
	].filter(Boolean);
	return parts.join(' · ') || EMPTY;
}

export function formatSires(sires: DatasheetSireRef[] | null | undefined): string {
	if (!sires || sires.length === 0) return EMPTY;

	return sires.map((s) => (typeof s === 'string' ? s : s.identification)).join(', ');
}

export function formatPhysiologicalState(state: DatasheetReproductionSection['physiological_state']): string {
	if (!state) return EMPTY;

	if (typeof state === 'string') return state;

	return state.label || state.code || EMPTY;
}

export function formatMovementType(type: string): string {
	return MOVEMENT_LABELS[type] ?? type;
}

export function formatWeighingMethod(method: string | null | undefined): string {
	if (!method) return EMPTY;

	return WEIGHING_METHOD_LABELS[method] ?? method;
}

export function formatShrunkCondition(condition: string | null | undefined, shrinkPct?: number | null): string {
	if (!condition) return EMPTY;

	const label = SHRUNK_LABELS[condition] ?? condition;
	return shrinkPct != null && shrinkPct > 0 ? `${label} (${shrinkPct}%)` : label;
}

export function formatBoolean(value: boolean | number | null | undefined, yes = 'Sí', no = 'No'): string {
	if (value === null || value === undefined) return EMPTY;

	return value ? yes : no;
}
