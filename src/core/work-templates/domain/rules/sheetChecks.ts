/** What the review's checks say about the current load, whatever the template. */
export interface SheetChecks {
	isValid: boolean;
	errors: string[];
	warnings: string[];
	validRowsCount: number;
}

/** A check result: valid when nothing blocks. */
export const validationOf = (errors: string[], warnings: string[], validRowsCount: number): SheetChecks => ({
	isValid: errors.length === 0,
	errors,
	warnings,
	validRowsCount
});

/** Tags that appear more than once, as the "Caravanas duplicadas" warning lists them. */
export const duplicatedTags = (tags: string[]): string[] =>
	Array.from(new Set(tags.filter((tag, idx) => tags.indexOf(tag) !== idx)));
