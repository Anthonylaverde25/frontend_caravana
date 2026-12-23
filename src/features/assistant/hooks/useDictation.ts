import { useCallback, useEffect, useRef, useState } from 'react';
import { useSnackbar } from 'notistack';
import { writeNumbersAsDigits } from '@/core/assistant/domain/spokenNumbers';
import { dictationRepository } from '@/core/assistant/infrastructure/repositories/ApiDictationRepository';
import { isMicrophoneSupported, openMicrophone, type Microphone } from '../dictation/microphone';
import { LiveTranscription } from '../dictation/liveTranscription';
import { joinDictation, microphoneErrorMessage } from '../dictation/dictationText';

/** Just under the two minutes the transcription service accepts. */
const MAX_SECONDS = 115;
/** Without new words for this long, the microphone turns itself off. */
const SILENCE_SECONDS = 10;

/**
 * - `starting`: waiting for the microphone.
 * - `listening`: recording; the text grows as the person talks.
 * - `finishing`: microphone off, waiting for the final text.
 * - `failed`: no text could be obtained; the recording is kept to try again.
 */
export type DictationStatus = 'idle' | 'starting' | 'listening' | 'finishing' | 'failed';

interface UseDictationParams {
	/** What is already written in the box. */
	value: string;
	onChange: (nextValue: string) => void;
	/** Sends the whole message; the box already holds it, so a blocked send loses nothing. */
	onSend: (text: string) => void;
	/** The conversation being written to. When it changes, the dictation ends there. */
	scope?: string | null;
}

interface Run {
	written: string;
	onChange: (nextValue: string) => void;
	partial: string;
	live: LiveTranscription;
	microphone: Microphone | null;
	recording: Blob | null;
	abort: AbortController;
	lastWordAt: number;
	liveLost: boolean;
	/** The person asked to send it as soon as the final text is ready. */
	sendWhenReady: boolean;
	timer?: number;
}

/** Turns speech into text for a message box. It only sends when the person asks for it (`finishAndSend`). */
export function useDictation({ value, onChange, onSend, scope }: UseDictationParams) {
	const { enqueueSnackbar } = useSnackbar();
	const [status, setStatus] = useState<DictationStatus>('idle');
	const [partial, setPartial] = useState('');
	const [seconds, setSeconds] = useState(0);
	const [liveLost, setLiveLost] = useState(false);
	const run = useRef<Run | null>(null);
	const latestSend = useRef(onSend);

	useEffect(() => {
		latestSend.current = onSend;
	}, [onSend]);

	const end = useCallback((ended: Run) => {
		window.clearInterval(ended.timer);
		ended.live.close();
		ended.abort.abort();
		void ended.microphone?.stop();
		ended.microphone = null;

		if (run.current === ended) {
			run.current = null;
			setStatus('idle');
			setPartial('');
		}
	}, []);

	const deliver = useCallback(
		(current: Run, text: string) => {
			if (run.current !== current) return;

			end(current);

			if (!text) {
				enqueueSnackbar('No se escuchó nada. Probá de nuevo, más cerca del micrófono.', { variant: 'info' });
				return;
			}

			const message = joinDictation(current.written, writeNumbersAsDigits(text));
			current.onChange(message);

			if (current.sendWhenReady) latestSend.current(message);
		},
		[end, enqueueSnackbar]
	);

	const transcribeRecording = useCallback(
		async (current: Run) => {
			if (!current.recording) return;

			setStatus('finishing');

			try {
				deliver(current, await dictationRepository.transcribe(current.recording, current.abort.signal));
			} catch {
				if (run.current !== current) return;

				// After a failure the person reviews the text before sending it.
				current.sendWhenReady = false;
				setStatus('failed');
				enqueueSnackbar('No se pudo pasar a texto. La grabación se conserva: podés reintentar.', {
					variant: 'error'
				});
			}
		},
		[deliver, enqueueSnackbar]
	);

	const finish = useCallback(async () => {
		const current = run.current;

		if (!current?.microphone) return;

		const { microphone } = current;
		current.microphone = null;
		window.clearInterval(current.timer);
		setStatus('finishing');
		current.recording = await microphone.stop();

		if (run.current !== current) return;

		try {
			deliver(current, await current.live.finish());
		} catch {
			if (run.current === current) await transcribeRecording(current);
		}
	}, [deliver, transcribeRecording]);

	/** One step: turns the microphone off and sends. Also works while the final text is on its way. */
	const finishAndSend = useCallback(() => {
		if (!run.current) return;

		run.current.sendWhenReady = true;
		void finish();
	}, [finish]);

	const start = useCallback(async () => {
		if (run.current) return;

		if (!isMicrophoneSupported()) {
			enqueueSnackbar('Este navegador no permite dictar acá: hace falta una conexión segura (HTTPS).', {
				variant: 'warning'
			});
			return;
		}

		const abort = new AbortController();
		const current: Run = {
			written: value,
			onChange,
			partial: '',
			microphone: null,
			recording: null,
			abort,
			lastWordAt: Date.now(),
			liveLost: false,
			sendWhenReady: false,
			live: new LiveTranscription(dictationRepository.openSession(abort.signal), {
				onPartial: (text) => {
					current.partial = text;
					current.lastWordAt = Date.now();

					if (run.current === current) setPartial(text);
				},
				onLost: () => {
					current.liveLost = true;

					if (run.current === current) setLiveLost(true);
				}
			})
		};
		run.current = current;
		setStatus('starting');
		setPartial('');
		setSeconds(0);
		setLiveLost(false);

		try {
			const microphone = await openMicrophone((chunk) => current.live.push(chunk));

			// Cancelled while the browser was asking for permission.
			if (run.current !== current) {
				void microphone.stop();
				return;
			}

			current.microphone = microphone;
		} catch (error) {
			if (run.current === current) {
				enqueueSnackbar(microphoneErrorMessage(error), { variant: 'warning' });
				end(current);
			}

			return;
		}

		const startedAt = Date.now();
		current.lastWordAt = startedAt;
		setStatus('listening');
		current.timer = window.setInterval(() => {
			const elapsed = Math.floor((Date.now() - startedAt) / 1000);
			// Without live text there is no way to tell silence: only the time limit applies.
			const silent = !current.liveLost && Date.now() - current.lastWordAt > SILENCE_SECONDS * 1000;
			setSeconds(elapsed);

			if (elapsed >= MAX_SECONDS || silent) void finish();
		}, 1000);
	}, [end, enqueueSnackbar, finish, onChange, value]);

	const cancel = useCallback(() => {
		if (run.current) end(run.current);
	}, [end]);

	const retry = useCallback(() => {
		if (run.current) void transcribeRecording(run.current);
	}, [transcribeRecording]);

	// Leaving the conversation or the screen turns the microphone off and keeps what was understood.
	useEffect(
		() => () => {
			const current = run.current;

			if (!current) return;

			if (current.partial) {
				current.onChange(joinDictation(current.written, writeNumbersAsDigits(current.partial)));
			}

			end(current);
		},
		[scope, end]
	);

	const active = status !== 'idle';

	return {
		status,
		active,
		seconds,
		liveLost,
		/** What the box shows: what was written plus what is being dictated. */
		text: active ? joinDictation(run.current?.written ?? value, partial) : value,
		start,
		finish,
		finishAndSend,
		cancel,
		retry
	};
}

export type Dictation = ReturnType<typeof useDictation>;
