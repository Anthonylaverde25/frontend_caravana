/** «A, B y C». */
export const joinNames = (names: string[]): string =>
	names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;

/** What to say on the confirm click: the only open question by its text, or how many are marked in red. */
export function missingAnswersNotice(missing: Record<string, string> | undefined): string | null {
	const messages = Object.values(missing ?? {});

	return messages.length > 1
		? `Quedan ${messages.length} preguntas por resolver, marcadas en rojo.`
		: (messages[0] ?? null);
}
