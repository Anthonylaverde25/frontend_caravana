import { CaravanEventRejectedError } from '../domain/errors/CaravanErrors';

interface RefusalBody {
	message?: string;
	errors?: Record<string, string[]>;
}

const refusalOf = (error: unknown): CaravanEventRejectedError => {
	const body = (error as { response?: { data?: RefusalBody } } | null)?.response?.data;

	return new CaravanEventRejectedError(body?.message ?? null, body?.errors ?? {});
};

/** The answer to an event sent to the server; its refusal comes out as an error of the domain. */
export const answerOf = async <T>(request: Promise<T>): Promise<T> => {
	try {
		return await request;
	} catch (error) {
		throw refusalOf(error);
	}
};
