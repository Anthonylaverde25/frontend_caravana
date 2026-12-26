import type { WeaningType } from '../entities/WeaningType';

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
