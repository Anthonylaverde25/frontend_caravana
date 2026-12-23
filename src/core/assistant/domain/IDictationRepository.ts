/** Short-lived permit to stream one dictation to the speech-to-text provider. */
export interface DictationPermit {
	clientSecret: string;
	url: string;
	sampleRate: number;
}

export interface IDictationRepository {
	/** Asks for a permit that already knows the company's batches and paddocks. */
	openSession(signal?: AbortSignal): Promise<DictationPermit>;

	/** Backup: turns a whole recording into text when the live connection failed. */
	transcribe(recording: Blob, signal?: AbortSignal): Promise<string>;
}
