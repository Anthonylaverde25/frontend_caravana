import axiosInstance from '@/utils/axios';
import type { DictationPermit, IDictationRepository } from '../../domain/IDictationRepository';

const TRANSCRIPTION_TIMEOUT_MS = 90_000;

interface PermitDTO {
	client_secret: string;
	url: string;
	sample_rate: number;
}

export class ApiDictationRepository implements IDictationRepository {
	async openSession(signal?: AbortSignal): Promise<DictationPermit> {
		const response = await axiosInstance.post<{ data: PermitDTO }>('/assistant/dictation/session', {}, { signal });
		const permit = response.data.data;

		return { clientSecret: permit.client_secret, url: permit.url, sampleRate: permit.sample_rate };
	}

	async transcribe(recording: Blob, signal?: AbortSignal): Promise<string> {
		const form = new FormData();
		form.append('audio', recording, 'dictation');

		const response = await axiosInstance.post<{ data: { text: string } }>(
			'/assistant/dictation/transcription',
			form,
			{ headers: { 'Content-Type': 'multipart/form-data' }, timeout: TRANSCRIPTION_TIMEOUT_MS, signal }
		);

		return response.data.data.text;
	}
}

export const dictationRepository = new ApiDictationRepository();
