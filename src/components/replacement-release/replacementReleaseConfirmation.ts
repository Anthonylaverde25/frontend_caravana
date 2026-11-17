/**
 * A movement that takes replacement heifers to Invernada is answered 409
 * `REPLACEMENT_RELEASE_CONFIRMATION` with the animals that would stop being replacement. The axios
 * interceptor asks here; the dialog host mounted at the app root shows them and answers.
 */

export const REPLACEMENT_RELEASE_CODE = 'REPLACEMENT_RELEASE_CONFIRMATION';
export const REPLACEMENT_RELEASE_CANCELLED_CODE = 'REPLACEMENT_RELEASE_CANCELLED';
export const REPLACEMENT_RELEASE_HEADER = 'X-Confirm-Replacement-Release';

export interface ReplacementReleaseAnimal {
	caravan_id: number;
	identification: string;
	from_label: string;
	to_label: string;
	target_batch_id: number | null;
	target_batch_name: string;
	target_activity_name: string;
}

export interface ReplacementReleaseRequest {
	message: string;
	animals: ReplacementReleaseAnimal[];
}

type Asker = (request: ReplacementReleaseRequest) => Promise<boolean>;

let asker: Asker | null = null;

/** The dialog host registers itself; returns the cleanup. */
export function registerReplacementReleaseAsker(next: Asker): () => void {
	asker = next;

	return () => {
		if (asker === next) {
			asker = null;
		}
	};
}

/** Resolves true when the user confirms the movement; false when cancelled or nobody can ask. */
export function askReplacementRelease(request: ReplacementReleaseRequest): Promise<boolean> {
	return asker ? asker(request) : Promise.resolve(false);
}

export function isReplacementReleaseAnswer(data: unknown): data is ReplacementReleaseRequest & { code: string } {
	return (
		typeof data === 'object' &&
		data !== null &&
		(data as { code?: unknown }).code === REPLACEMENT_RELEASE_CODE &&
		Array.isArray((data as { animals?: unknown }).animals)
	);
}
