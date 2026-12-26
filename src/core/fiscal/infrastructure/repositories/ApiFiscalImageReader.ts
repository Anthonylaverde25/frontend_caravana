import { isCancel } from 'axios';
import axiosInstance from '@/utils/axios';
import { ProviderRecognition } from '../../domain/entities/ProviderRecognition';
import { FiscalImageNotReadError } from '../../domain/errors/FiscalImageErrors';
import { ProviderRecognitionMapper } from '../mappers/ProviderRecognitionMapper';

const refusalOf = (error: unknown): FiscalImageNotReadError => {
	const body = (
		error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } } | null
	)?.response?.data;

	return new FiscalImageNotReadError(body?.errors?.document?.[0] ?? body?.message ?? null, isCancel(error));
};

/** Sends the image of a provider document to be read; nothing is created on the server. Throws FiscalImageNotReadError. */
export class ApiFiscalImageReader {
	async read(file: File, signal?: AbortSignal): Promise<ProviderRecognition> {
		const form = new FormData();
		form.append('document', file);

		const request = axiosInstance.post('/fiscal-documents/read-image', form, {
			headers: { 'Content-Type': 'multipart/form-data' },
			// GPT may take a while on a photo; above the backend's own limit to the agent.
			timeout: 220_000,
			signal
		});

		const response = await request.catch((error: unknown) => {
			throw refusalOf(error);
		});

		return ProviderRecognitionMapper.toDomain(response.data);
	}
}
