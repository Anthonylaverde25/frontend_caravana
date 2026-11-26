import type { Partner } from '@/core/partners/domain/entities/Partner';
import type { Farm } from '@/core/partners/domain/entities/Farm';
import type { AnimalCategory } from '@/core/categories/domain/entities/AnimalCategory';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import { emptyExternalBatchForm, ExternalBatchFormInput } from '@/ui/batches/components/external/externalBatchSchema';
import { ING02_CATEGORY_LINES } from '@/ui/work-templates/templates/ing02/ing02SheetModel';

export { ING02_CATEGORY_LINES };

/** What the reading of an ING-02 says: the header cells and one row per breed line, as text. */
export interface Ing02ScanReading {
	context: Record<string, unknown>;
	rows: Record<string, unknown>[];
}

/** A cell the reading could not turn into a form value, to mark in the review. */
export interface Ing02ScanNote {
	field: string;
	severity: 'error' | 'warning';
	message: string;
}

export interface Ing02Catalogs {
	suppliers: Partner[];
	farms: Farm[];
	categories: AnimalCategory[];
	breeds: Breed[];
}

const cell = (value: unknown): string => {
	const raw = value && typeof value === 'object' && 'value' in (value as object) ? (value as { value: unknown }).value : value;

	return raw == null ? '' : String(raw).trim();
};

const norm = (value: string): string =>
	value
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toUpperCase()
		.replace(/\s+/g, ' ')
		.trim();

const digits = (value: string): string => value.replace(/\D/g, '');

const numberOf = (value: string): number | null => {
	const clean = value.replace(',', '.').replace(/[^\d.]/g, '');

	return clean === '' || Number.isNaN(Number(clean)) ? null : Number(clean);
};

const dateOf = (value: string): string | null => {
	const dmy = value.match(/^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})$/);

	if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;

	return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
};

/** The boxes marked on a line's SEXO cell: "M", "H", "Mixto", or several separated by commas. */
const calfSexOf = (value: string): ('M' | 'H' | 'MIXED')[] =>
	norm(value)
		.split(/[,;/\s]+/)
		.map((part) => (part === 'M' || part.startsWith('MACHO') ? 'M' : part === 'H' || part.startsWith('HEMBRA') ? 'H' : part.startsWith('MIX') || part === 'AMBOS' ? 'MIXED' : null))
		.filter((sex, i, all): sex is 'M' | 'H' | 'MIXED' => sex !== null && all.indexOf(sex) === i);

interface ReadLine {
	position: number;
	category: AnimalCategory | undefined;
	heads: number | null;
	sexes: ('M' | 'H' | 'MIXED')[];
	males: number | null;
	females: number | null;
}

/**
 * Turns the reading of a hand-filled ING-02 into the "Nueva orden de ingreso" form, so the person
 * reviews it in the same dialog where any purchase is declared, and confirms. Names are matched
 * against the catalogues; what does not match exactly is left blank or flagged, never guessed —
 * a provider is chosen by its CUIT first, then by an exact name, and a fuzzy name is only a hint.
 * The troop is read as the sheet lays it out: each category line with its head and, only on a
 * Ternero line, its sex; each breed line with the category number it belongs to.
 */
export function ing02ScanToForm(reading: Ing02ScanReading, catalogs: Ing02Catalogs): { values: ExternalBatchFormInput; notes: Ing02ScanNote[] } {
	const c = (key: string) => cell(reading.context[key]);
	const values = emptyExternalBatchForm();
	const notes: Ing02ScanNote[] = [];
	const note = (field: string, severity: Ing02ScanNote['severity'], message: string) => notes.push({ field, severity, message });

	// Provider: CUIT, then exact name; an approximate name is only advised.
	const cuit = digits(c('cuit_proveedor'));
	const providerName = c('proveedor');
	const provider =
		(cuit.length >= 8 ? catalogs.suppliers.find((s) => digits(s.cuit) === cuit) : undefined) ??
		catalogs.suppliers.find((s) => norm(s.name) === norm(providerName));

	if (provider) {
		values.provider_id = provider.id;
	} else {
		const similar = catalogs.suppliers.find((s) => providerName !== '' && norm(s.name).includes(norm(providerName)));

		note(
			'provider_id',
			'warning',
			similar
				? `La hoja dice "${providerName}": ¿es ${similar.name}? Elegilo en el formulario.`
				: `No hay un proveedor "${providerName || '(vacío)'}"${cuit ? ` con CUIT ${c('cuit_proveedor')}` : ''}. Elegilo o crealo.`
		);
	}

	// Establishment: its exact name, or its RENSPA, among the provider's.
	const farmName = c('establecimiento');
	const renspa = digits(c('renspa_origen'));
	const ofProvider = provider ? catalogs.farms.filter((f) => f.provider_id === provider.id) : [];
	const farm =
		ofProvider.find((f) => norm(f.name) === norm(farmName)) ??
		(renspa.length >= 8 ? ofProvider.find((f) => digits(f.renspa ?? '') === renspa) : undefined);

	if (farm) values.farm_id = farm.id;
	else note('farm_id', 'warning', `Establecimiento "${farmName || '(vacío)'}" sin identificar: elegilo en el formulario.`);

	const purchase = dateOf(c('fecha_compra'));
	if (purchase) values.purchase_date = purchase;
	else note('purchase_date', 'warning', `No se entiende la fecha de compra "${c('fecha_compra')}".`);

	values.responsable = c('responsable');

	// TROPA COMPRADA · CATEGORÍAS Y SEXO: one line per category bought. A blank line is not one.
	const lines: ReadLine[] = Array.from({ length: ING02_CATEGORY_LINES }, (_, i) => i + 1)
		.filter((n) => c(`categoria_${n}`) !== '' || c(`cabezas_${n}`) !== '')
		.map((n) => {
			const name = c(`categoria_${n}`);

			return {
				position: n,
				category: catalogs.categories.find((cat) => norm(cat.name) === norm(name) || norm(cat.code) === norm(name)),
				heads: numberOf(c(`cabezas_${n}`)),
				sexes: calfSexOf(c(`sexo_${n}`)),
				males: numberOf(c(`machos_${n}`)),
				females: numberOf(c(`hembras_${n}`))
			};
		});

	lines.forEach((line, index) => {
		const name = c(`categoria_${line.position}`);
		const label = line.category?.name ?? `La categoría ${line.position}`;

		if (!line.category) note(`categories.${index}`, 'error', `Categoría "${name || '(vacía)'}" desconocida.`);
		if (line.heads == null) note(`categories.${index}`, 'error', `${label} no tiene cabezas escritas.`);
		if (line.category && line.category.sex !== 'BOTH' && line.sexes.length > 0) {
			note(`categories.${index}`, 'warning', `${line.category.name} fija su sexo: se ignora lo marcado en SEXO.`);
		}
		if (line.category?.sex === 'BOTH' && line.sexes.length > 1) {
			note(`categories.${index}`, 'error', `${line.category.name}: hay más de un sexo marcado (${line.sexes.join(', ')}).`);
		}
	});

	values.categories =
		lines.length > 0 ? lines.map((line) => ({ category_id: line.category?.id ?? null, head_count: line.heads })) : [{ category_id: null, head_count: null }];
	if (lines.length === 0) note('categories', 'error', 'La tabla de categorías está vacía.');

	// The troop's sexes follow from its lines: the fixed ones, and what the Ternero line marks.
	const fixed = (sex: 'M' | 'H') => lines.filter((l) => l.category?.sex === sex).reduce((sum, l) => sum + (l.heads ?? 0), 0);
	const calves = lines.filter((l) => l.category?.sex === 'BOTH');
	const calf = calves.length === 1 ? calves[0] : null;
	let calfMales: number | null = null;

	if (calf) {
		const sex = calf.sexes.length === 1 ? calf.sexes[0] : 'MIXED';
		const heads = calf.heads ?? 0;

		if (sex === 'M') calfMales = heads;
		else if (sex === 'H') calfMales = 0;
		else if (calf.males != null || calf.females != null) {
			calfMales = calf.males ?? (calf.females != null ? heads - calf.females : null);

			if (calf.males != null && calf.females != null && calf.males + calf.females !== heads) {
				note('male_count', 'error', `${calf.category?.name}: machos (${calf.males}) y hembras (${calf.females}) no suman las ${heads} cabezas.`);
				calfMales = null;
			}
		}
	}

	const males = fixed('M') + (calf ? (calfMales ?? 0) : 0);
	const females = fixed('H') + (calf ? (calfMales != null ? (calf.heads ?? 0) - calfMales : 0) : 0);

	if (calf && calfMales == null) {
		values.sex_composition = 'MIXED';
	} else if (males > 0 && females > 0) {
		values.sex_composition = 'MIXED';
		values.male_count = males;
		values.female_count = females;
	} else if (males > 0) values.sex_composition = 'MALE';
	else if (females > 0) values.sex_composition = 'FEMALE';

	// RAZAS POR CATEGORÍA: each line with the category number it belongs to.
	const breedLines = reading.rows
		.map((row) => ({ catNumber: cell(row.cat_nro), breed: cell(row.raza), color: cell(row.pelaje), heads: numberOf(cell(row.cabezas)) }))
		.filter((line) => line.breed !== '');

	values.breeds = breedLines.map((line, index) => {
		const breed = catalogs.breeds.find((b) => norm(b.name) === norm(line.breed));
		const color = breed?.colors?.find((col) => norm(col.name) === norm(line.color));
		const number = numberOf(line.catNumber);
		// One category: a breed line without number is of it.
		const position = number ?? (lines.length === 1 ? lines[0].position : null);

		if (!breed) note(`breeds.${index}`, 'error', `Raza "${line.breed}" desconocida.`);
		else if (line.color !== '' && !color) note(`breeds.${index}`, 'error', `"${line.color}" no es un pelaje de ${breed.name}.`);

		if (number != null && !lines.some((l) => l.position === number)) {
			note(`breeds.${index}`, 'error', `La raza ${line.breed} dice categoría ${line.catNumber}, que la hoja no tiene.`);
		} else if (position == null && lines.length > 1) {
			note(`breeds.${index}`, 'warning', `La raza ${line.breed} no dice su categoría (Cat. N°): vale para toda la tropa.`);
		}

		return { breed_id: breed?.id ?? null, color_id: color?.id ?? null, category_position: position, head_count: line.heads };
	});

	if (values.breeds.length === 0) {
		values.breeds = [{ breed_id: null, color_id: null }];
		note('breeds', 'error', 'La tabla de razas está vacía.');
	}

	// Mixed calves of several breeds: the form takes machos and hembras breed by breed, and the sheet
	// says them for the whole line. They are not split by guessing: the reviewer types them per breed.
	if (calf && calfMales != null && calf.sexes[0] !== 'M' && calf.sexes[0] !== 'H') {
		const calfBreeds = values.breeds.filter((b) => b.category_position === calf.position);

		if (calfBreeds.length > 1) {
			note(
				'male_count',
				'warning',
				`La hoja dice ${calf.males ?? '?'} machos y ${calf.females ?? '?'} hembras de ${calf.category?.name ?? 'terneros'}, que tienen ${calfBreeds.length} razas: el formulario los pide por raza. Cargalos en cada raza o dejalos vacíos (se anotan al recibir).`
			);
		}
	}

	// Head by breed that do not fit in their category: a misread number or a line on the wrong category.
	lines.forEach((line) => {
		const ofLine = values.breeds.filter((b) => b.category_position === line.position && b.head_count != null);
		const sum = ofLine.reduce((total, b) => total + Number(b.head_count), 0);

		if (ofLine.length > 0 && line.heads != null && sum > line.heads) {
			note('breeds', 'warning', `Las razas de ${line.category?.name ?? `la categoría ${line.position}`} suman ${sum} cabezas y la categoría tiene ${line.heads}.`);
		}
	});

	values.estimated_weight = numberOf(c('peso_aprox'));
	values.shrink_percent = numberOf(c('desbaste'));
	values.observations = c('observaciones');

	return { values, notes };
}
