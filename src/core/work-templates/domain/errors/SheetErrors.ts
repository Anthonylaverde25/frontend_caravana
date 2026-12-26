import type { SheetRefusal } from '../entities/SheetRefusal';

/** A sheet that was not saved. */
export class SheetNotSavedError extends Error {
	constructor(
		/** What the server said, or what failed on the way to it. Blank when there is nothing to say. */
		message: string,
		/** What is wrong with the sheet. Null when the failure is not about it. */
		readonly refusal: SheetRefusal | null
	) {
		super(message);
		this.name = 'SheetNotSavedError';
	}
}
