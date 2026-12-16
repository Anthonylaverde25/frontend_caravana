import { useMemo, useState } from 'react';
import { type ConceptionOrigin, useConceptionQuestions } from '@/features/gestation/hooks/useConceptionQuestions';
import { type DiagnosisEntryState, toPayload } from '../../diagnosis-entry/diagnosisEntryModel';

const PREFIX = 'conception_origins.';

/** The questions of the closing about when the pregnant ones got pregnant, and their answers. */
export function useConceptionOrigins(orderId: number, closingDate: string, entries: DiagnosisEntryState) {
	const diagnoses = useMemo(() => toPayload(entries).diagnoses, [entries]);
	const { questions, isLoading, isError } = useConceptionQuestions(orderId, closingDate, diagnoses);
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
		isLoading,
		isError,
		answer,
		validate,
		flag,
		/** Answered as pregnant before this service: out of its figures. */
		beforeCount: asked.filter((id) => answers[id] === 'BEFORE').length,
		payload: asked.map((id) => ({ female_caravan_id: id, origin: answers[id] }))
	};
}

export type ConceptionOriginsController = ReturnType<typeof useConceptionOrigins>;
