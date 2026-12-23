import type { Dictation } from '@/features/assistant/hooks/useDictation';

/** What an empty message box says while dictating; null leaves its usual text. */
export function dictationPlaceholder({ status, liveLost }: Dictation): string | null {
	if (status === 'starting') return 'Abriendo el micrófono…';

	if (status === 'listening') return liveLost ? 'Grabando: el texto aparece al terminar' : 'Escuchando…';

	if (status === 'finishing') return 'Pasando a texto…';

	if (status === 'failed') return 'No se pudo pasar a texto';

	return null;
}
