import { useState } from 'react';
import type { ConceptionOrigin, ConceptionQuestion } from '@/features/gestation/hooks/useClosingQuestions';

const PREFIX = 'conception_origins.';

/** The questions of the closing about when the pregnant ones got pregnant, and their answers. */
export function useConceptionOrigins(questions: ConceptionQuestion[]) {
	const [answers, setAnswers] = useState<Record<number, ConceptionOrigin>>({});
	const [errors, setErrors] = useState<Record<string, string>>({});

	const answer = (femaleIds: number[], origin: ConceptionOrigin) => {
		setAnswers((prev) => ({ ...prev, ...Object.fromEntries(femaleIds.map((id) => [id, origin])) }));
		setErrors({});
	};

	/** Flags the questions with a female still to be answered; true when there is none. */
	const validate = (): boolean => {
		const missing = questions.filter((q) => q.females.some((female) => !answers[female.caravan_id]));
		setErrors(Object.fromEntries(missing.map((q) => [q.key, 'Respondé cuándo se preñaron para cerrar la orden.'])));
		return missing.length === 0;
	};

	/** Paints the API's answer on its questions; false when the error is about something else. */
	const flag = (fieldErrors: Record<string, string[]> | undefined): boolean => {
		const own = Object.entries(fieldErrors ?? {}).filter(([key]) => key.startsWith(PREFIX));
		setErrors(Object.fromEntries(own.map(([key, messages]) => [key.slice(PREFIX.length), messages[0]])));
		return own.length > 0;
	};

	const asked = questions.flatMap((q) => q.females.map((female) => female.caravan_id)).filter((id) => answers[id]);

	return {
		questions,
		answers,
		errors,
		answer,
		validate,
		flag,
		/** Answered as pregnant before this service: out of its figures. */
		beforeIds: asked.filter((id) => answers[id] === 'BEFORE'),
		payload: asked.map((id) => ({ female_caravan_id: id, origin: answers[id] }))
	};
}

export type ConceptionOriginsController = ReturnType<typeof useConceptionOrigins>;
