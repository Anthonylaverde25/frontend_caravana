/** What was dictated goes after what was already written. */
export function joinDictation(written: string, dictated: string): string {
	if (!dictated) return written;

	return /\S$/.test(written) ? `${written} ${dictated}` : `${written}${dictated}`;
}

export function microphoneErrorMessage(error: unknown): string {
	const name = error instanceof DOMException ? error.name : '';

	if (name === 'NotAllowedError') {
		return 'El navegador no tiene permiso para usar el micrófono. Habilitalo en el candado de la barra de direcciones.';
	}

	if (name === 'NotFoundError') return 'No se encontró ningún micrófono.';

	return 'No se pudo abrir el micrófono. Fijate que no lo esté usando otro programa.';
}

export function formatDictationTime(seconds: number): string {
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
