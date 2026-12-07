import { InputOption } from '@/core/stock/domain/rules/lineConversion';
import { PaperUnit } from '@/core/fiscal/domain/entities/ProviderRecognition';
import { LineRead } from '../fiscalEntryState';
import { inputValue } from './linesFromRead';

/** Symbols of the content's unit, as a paper writes them. */
const SYMBOLS: Record<string, string> = {
	KG: 'kg',
	G: 'g',
	TN: 'tn',
	QQ: 'qq',
	L: 'l',
	ML: 'ml',
	UNIT: 'u',
	DOSE: 'ds',
	M: 'm'
};

const number = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 4 });

/** "Rollos … x 1000": the words of the paper the reading relied on. */
export function paperWords(paper: PaperUnit | null, basis: 'PRINTED' | 'DESCRIBED' | 'NONE'): string {
	if (!paper) return '';

	const word = basis === 'DESCRIBED' ? paper.described : paper.printed;
	const content = paper.content
		? `x ${number(paper.content.quantity)}${paper.content.code ? ` ${SYMBOLS[paper.content.code] ?? paper.content.code.toLowerCase()}` : ''}`
		: '';

	return [word, content].filter(Boolean).join(' … ');
}

/** What the unit cell of a read row says under the select (Delivery I). */
export type UnitCaption =
	| { kind: 'read'; text: string }
	| { kind: 'suggestion'; text: string; value: string }
	| { kind: 'warning'; text: string };

const labels = (ids: number[], options: InputOption[]) =>
	ids.map((id) => options.find((o) => o.value === `p:${id}`)?.label).filter(Boolean) as string[];

/**
 * The caption of a read row's unit: where the chosen unit came from, the description's suggestion
 * with its "Usar", or why it stays empty. Nothing once the item changed or the user chose another.
 */
export function unitCaption(
	read: LineRead | null,
	itemId: number | null,
	value: string,
	options: InputOption[]
): UnitCaption | null {
	const input = read?.input;

	if (!input || input.itemId !== itemId) return null;

	const words = paperWords(read.paperUnit, input.basis);
	const quoted = words ? `«${words}»` : '';
	const chosen = inputValue(input);

	if (input.status === 'MATCHED' || input.status === 'SINGLE_OPTION') {
		if (value !== chosen) return null;

		return input.status === 'MATCHED'
			? { kind: 'read', text: `Leído por IA: ${quoted}` }
			: { kind: 'read', text: 'Única opción del ítem' };
	}

	if (value) return null;

	if (input.status === 'SUGGESTED') {
		const label = options.find((o) => o.value === chosen)?.label;

		return label
			? {
					kind: 'suggestion',
					text: `${input.basis === 'DESCRIBED' ? 'Del detalle' : 'El papel dice'}: ${quoted} → ${label}`,
					value: chosen
				}
			: null;
	}

	if (input.status === 'NOT_PRINTED') return { kind: 'warning', text: 'El papel no indica la unidad' };

	const has = labels(input.candidates, options);

	if (input.status === 'AMBIGUOUS') {
		return {
			kind: 'warning',
			text: has.length > 1 ? `Puede ser ${has.join(' o ')}` : `El papel dice ${quoted}: elegí cuál`
		};
	}

	// NO_MATCH
	const says = `${input.basis === 'DESCRIBED' ? 'El detalle dice' : 'El papel dice'} ${quoted}`;

	switch (input.reason) {
		case 'CONTENT_MISMATCH':
			return { kind: 'warning', text: `${says}; el ítem tiene ${has.join(' y ')}` };
		case 'NO_PRESENTATION':
			return { kind: 'warning', text: `${says}; el ítem no tiene esa presentación` };
		default:
			return { kind: 'warning', text: `${says}; el ítem no se carga en esa unidad` };
	}
}
