import pcmWorkletUrl from './pcmWorklet.js?url&no-inline';

/** What the live transcription expects: 24 kHz, mono, 16 bits. */
export const DICTATION_SAMPLE_RATE = 24_000;

const FLUSH_TIMEOUT_MS = 500;

export interface Microphone {
	/** Turns the microphone off, once the last chunk was delivered, and returns the whole recording. */
	stop(): Promise<Blob>;
}

export function isMicrophoneSupported(): boolean {
	return (
		Boolean(navigator.mediaDevices?.getUserMedia) &&
		typeof AudioWorkletNode !== 'undefined' &&
		typeof MediaRecorder !== 'undefined'
	);
}

/** Opens the microphone: raw chunks as the person talks, plus a compressed recording as a backup. */
export async function openMicrophone(onChunk: (chunk: Int16Array) => void): Promise<Microphone> {
	// Created before any await: browsers tie the audio context to the click.
	const context = new AudioContext();
	let stream: MediaStream | null = null;

	const release = () => {
		stream?.getTracks().forEach((track) => track.stop());

		if (context.state !== 'closed') void context.close();
	};

	try {
		stream = await navigator.mediaDevices.getUserMedia({
			audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
		});
		await context.audioWorklet.addModule(pcmWorkletUrl);
		await context.resume();

		const node = new AudioWorkletNode(context, 'pcm-worklet', {
			processorOptions: { targetRate: DICTATION_SAMPLE_RATE }
		});
		let onFlushed: (() => void) | null = null;
		node.port.onmessage = ({ data }: MessageEvent<Int16Array | null>) => {
			if (data) onChunk(data);
			else onFlushed?.();
		};
		context.createMediaStreamSource(stream).connect(node);
		// The node writes nothing to its output: connecting it only keeps it running.
		node.connect(context.destination);

		const recorder = new MediaRecorder(stream);
		const parts: Blob[] = [];
		recorder.ondataavailable = ({ data }) => parts.push(data);
		recorder.start();

		return {
			stop: async () => {
				await new Promise<void>((resolve) => {
					const timer = window.setTimeout(resolve, FLUSH_TIMEOUT_MS);
					onFlushed = () => {
						window.clearTimeout(timer);
						resolve();
					};
					node.port.postMessage('flush');
				});

				if (recorder.state !== 'inactive') {
					await new Promise<void>((resolve) => {
						recorder.onstop = () => resolve();
						recorder.stop();
					});
				}

				release();

				return new Blob(parts, { type: recorder.mimeType });
			}
		};
	} catch (error) {
		release();
		throw error;
	}
}
