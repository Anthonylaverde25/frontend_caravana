import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import { MotherCalfSeparationError } from '../domain/errors/TransferErrors';

/** Asks how the calves the movement parts are weaned; null when the user gives up the movement. */
export type AskWeaning = (message: string) => Promise<WeaningType | null>;

/**
 * Parting mothers from their calves weans the calves: a movement refused for that asks the kind of
 * weaning and is sent once more with it. Without an answer the refusal stands.
 */
export async function withWeaningAnswer<T>(
	send: (weaningType?: WeaningType) => Promise<T>,
	askWeaning: AskWeaning
): Promise<T> {
	try {
		return await send();
	} catch (error) {
		if (!(error instanceof MotherCalfSeparationError)) throw error;

		const weaningType = await askWeaning(error.message);

		if (weaningType === null) throw error;

		return send(weaningType);
	}
}
