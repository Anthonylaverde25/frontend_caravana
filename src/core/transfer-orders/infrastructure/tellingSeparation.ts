import { MotherCalfSeparationError } from '../domain/errors/TransferErrors';

interface SeparationBody {
	code?: string;
	message?: string;
	errors?: Record<string, string[]>;
}

/**
 * Sends a movement, whatever its endpoint. The answer that it would part mothers from their calves
 * at foot is thrown as MotherCalfSeparationError; any other failure goes through as it is.
 */
export async function tellingSeparation<T>(send: () => Promise<T>): Promise<T> {
	try {
		return await send();
	} catch (error) {
		const body = (error as { response?: { data?: SeparationBody } } | null)?.response?.data;

		if (body?.code !== 'MOTHER_CALF_SEPARATION') throw error;

		throw new MotherCalfSeparationError(
			body.errors?.weaning_type?.[0] ?? body.message ?? 'Este movimiento separa crías de su madre.',
			error
		);
	}
}
