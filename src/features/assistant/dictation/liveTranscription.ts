import type { DictationPermit } from '@/core/assistant/domain/IDictationRepository';

const FINISH_TIMEOUT_MS = 8_000;
const EVENT_PREFIX = 'conversation.item.input_audio_transcription';

interface ProviderEvent {
	type: string;
	delta?: string;
	transcript?: string;
}

export interface LiveTranscriptionListener {
	onPartial(text: string): void;
	/** The live text stopped for good; the recording is what is left. */
	onLost(): void;
}

function toBase64(chunk: Int16Array): string {
	const bytes = new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);

	return btoa(String.fromCharCode(...bytes));
}

/**
 * One dictation streamed to OpenAI's realtime transcription. Audio pushed before the connection is
 * ready waits in a queue, so the first words are never lost. This is the only file that knows the
 * provider's protocol.
 */
export class LiveTranscription {
	private socket: WebSocket | null = null;

	private queue: string[] = [];

	private partial = '';

	private committed = false;

	private lost = false;

	private closed = false;

	private settle: { resolve: (text: string) => void; reject: (error: Error) => void } | null = null;

	constructor(
		permit: Promise<DictationPermit>,
		private readonly listener: LiveTranscriptionListener
	) {
		permit.then((value) => this.connect(value)).catch(() => this.lose());
	}

	push(chunk: Int16Array): void {
		if (this.lost || this.closed) return;

		this.queue.push(JSON.stringify({ type: 'input_audio_buffer.append', audio: toBase64(chunk) }));
		this.flush();
	}

	/** Closes the turn and waits for the final text. Rejects when only the recording can give it. */
	finish(): Promise<string> {
		if (this.lost) return Promise.reject(new Error('Live transcription lost'));

		return new Promise<string>((resolve, reject) => {
			const timer = window.setTimeout(() => this.lose(), FINISH_TIMEOUT_MS);
			this.settle = {
				resolve: (text) => {
					window.clearTimeout(timer);
					resolve(text);
				},
				reject: (error) => {
					window.clearTimeout(timer);
					reject(error);
				}
			};
			this.committed = true;
			this.queue.push(JSON.stringify({ type: 'input_audio_buffer.commit' }));
			this.flush();
		}).finally(() => this.close());
	}

	close(): void {
		this.closed = true;
		this.queue = [];
		this.socket?.close();
	}

	private connect(permit: DictationPermit): void {
		if (this.closed || this.lost) return;

		// Browsers cannot set headers on a WebSocket: the short-lived secret goes as a subprotocol.
		const socket = new WebSocket(permit.url, ['realtime', `openai-insecure-api-key.${permit.clientSecret}`]);
		this.socket = socket;
		socket.onopen = () => this.flush();
		socket.onmessage = ({ data }: MessageEvent<string>) => this.receive(JSON.parse(data) as ProviderEvent);
		socket.onclose = () => this.lose();
	}

	private flush(): void {
		if (this.socket?.readyState !== WebSocket.OPEN) return;

		this.queue.forEach((message) => this.socket?.send(message));
		this.queue = [];
	}

	private receive(event: ProviderEvent): void {
		if (this.closed || this.lost) return;

		if (event.type === `${EVENT_PREFIX}.delta`) {
			this.partial += event.delta ?? '';
			this.listener.onPartial(this.partial.trim());
		} else if (event.type === `${EVENT_PREFIX}.completed` && this.committed) {
			this.settle?.resolve((event.transcript ?? '').trim());
		} else if (event.type === 'error' || event.type === `${EVENT_PREFIX}.failed`) {
			this.lose();
		}
	}

	private lose(): void {
		if (this.lost || this.closed) return;

		this.lost = true;
		this.queue = [];
		this.socket?.close();
		this.settle?.reject(new Error('Live transcription lost'));
		this.listener.onLost();
	}
}
