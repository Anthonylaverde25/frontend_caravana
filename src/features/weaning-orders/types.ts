import type { RelatedWeaningOrder, WeaningOrderStatus } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import { WeaningRejectedError } from '@/core/weaning-orders/domain/errors/WeaningErrors';
import { reasonOf } from '@/core/weaning-orders/infrastructure/weaningRefusal';

export type * from '@/core/weaning-orders/domain/entities/WeaningOrder';
export type { WeaningType };

export const WEANING_TYPE_LABELS: Record<WeaningType, string> = {
	TRADITIONAL: 'Tradicional',
	ANTICIPATED: 'Anticipado',
	EARLY: 'Precoz'
};

/** The word the DEST-01 sheet prints next to each box, and the one the scan reads back. */
export const WEANING_TYPE_SHEET_TEXT: Record<WeaningType, string> = {
	TRADITIONAL: 'TRADICIONAL',
	ANTICIPATED: 'ANTICIPADO',
	EARLY: 'PRECOZ'
};

export const WEANING_TYPES: WeaningType[] = ['TRADITIONAL', 'ANTICIPATED', 'EARLY'];

/** The type a sheet or a screen wrote, or null when it is none of the three (two boxes crossed). */
export const weaningTypeFromText = (text: string | null | undefined): WeaningType | null => {
	const value = (text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase();

	if (!value) return null;

	return WEANING_TYPES.find((type) => type === value || WEANING_TYPE_SHEET_TEXT[type] === value) ?? null;
};

/** "DS-…-0001 (Recría) y DS-…-0002 (Cría)": the orders one decision produced, by activity. */
export const ordersByActivityText = (
	first: { code: string; destination_activity?: { name: string | null } },
	related: RelatedWeaningOrder[]
): string =>
	[first, ...related].map((o) => `${o.code} (${o.destination_activity?.name ?? 'otra actividad'})`).join(' y ');

/** Why the server refused it, or the fallback when it did not say. */
export const weaningOrderErrorMessage = (error: unknown, fallback: string): string =>
	(error instanceof WeaningRejectedError ? error.reason : reasonOf(error)) ?? fallback;

/** What the server said of each refused calf, as it said it, by tag. */
export const messagesByTag = (error: unknown): Record<string, string[]> =>
	error instanceof WeaningRejectedError
		? Object.fromEntries(error.calves.map(({ tag, problems }) => [tag, problems.map(({ message }) => message)]))
		: {};

/** What a weaning did differently from its order. */
export type WeaningDeviationKind = 'DESTINATION' | 'WEANING_TYPE' | 'CATEGORY' | 'LATE' | 'NOT_WEANED';

export const WEANING_DEVIATION_KINDS: WeaningDeviationKind[] = [
	'DESTINATION',
	'WEANING_TYPE',
	'CATEGORY',
	'LATE',
	'NOT_WEANED'
];

export const WEANING_DEVIATION_LABELS: Record<WeaningDeviationKind, string> = {
	DESTINATION: 'Destino',
	WEANING_TYPE: 'Tipo de destete',
	CATEGORY: 'Categoría',
	LATE: 'Destete tardío',
	NOT_WEANED: 'No destetadas'
};

/** GET /weaning-deviations: one calf of an order, weaned (or not) off the plan, and its review. */
export interface WeaningDeviation {
	id: number;
	weaning_order_id: number;
	order_code: string | null;
	order_status: WeaningOrderStatus | null;
	weaning_order_animal_id: number;
	caravan_id: number;
	identification: string | null;
	sex: string | null;
	source_batch_name: string | null;
	kind: WeaningDeviationKind;
	kind_label: string;
	planned: string | null;
	actual: string | null;
	metadata: Record<string, unknown>;
	occurred_at: string;
	recorded_by: { id: number; name: string | null } | null;
	is_reviewed: boolean;
	reviewed_at: string | null;
	reviewed_by: { id: number; name: string | null } | null;
	review_note: string | null;
}
