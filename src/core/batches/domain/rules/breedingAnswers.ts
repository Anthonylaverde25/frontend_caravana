import type {
	BreedingAnswer,
	BreedingFemale,
	BreedingQuestion,
	BreedingRest,
	BreedingStepPayload,
	BreedingTarget
} from '../breedingStep';

/** What the user has answered so far about one batch. Nothing comes answered. */
export interface BreedingDraft {
	answer: BreedingAnswer | null;
	targetBatchId: number | null;
	newBatchName: string;
	/** The ones ticked in the sheet; null = all of them. */
	chosenIds: number[] | null;
	rest: BreedingRest | null;
	toReplacement: boolean | null;
}

/** Problem of each field, named as the API names it. */
export type BreedingErrors = Partial<Record<keyof BreedingStepPayload | 'date', string>>;

export const EMPTY_DRAFT: BreedingDraft = {
	answer: null,
	targetBatchId: null,
	newBatchName: '',
	chosenIds: null,
	rest: null,
	toReplacement: null
};

/** They go to another batch, so the user can say which ones. */
export const movesAnimals = (answer: BreedingAnswer | null) => answer === 'EXISTING_BATCH' || answer === 'NEW_BATCH';

/** The ones that become Cría with that answer. */
export function passingFemales(question: BreedingQuestion, draft: BreedingDraft): BreedingFemale[] {
	if (draft.answer === 'WHOLE_BATCH') return question.females;

	if (!movesAnimals(draft.answer)) return [];

	if (draft.chosenIds === null) return question.females;

	const chosen = new Set(draft.chosenIds);
	return question.females.filter((female) => chosen.has(female.caravan_id));
}

export const asksReplacement = (question: BreedingQuestion, draft: BreedingDraft) =>
	passingFemales(question, draft).filter((female) => female.asks_replacement).length;

/** The cull cows among them: they stay as cows, not as replacement. */
export const cullCows = (question: BreedingQuestion, draft: BreedingDraft) =>
	passingFemales(question, draft).filter((female) => female.asks_replacement && female.cull_cow).length;

/** The calves that change batch without being picked; null when none does. */
export function calvesAtFootText(passing: BreedingFemale[]): string | null {
	const calves = passing.reduce((sum, female) => sum + (female.calves_at_foot ?? 0), 0);

	if (calves === 0) return null;

	if (calves > 1) return `Las ${calves} crías al pie van con sus madres.`;

	return passing.length === 1 ? 'La cría al pie va con ella.' : 'También va 1 cría al pie, con su madre.';
}

/** What to know of the batch they go to: another paddock, or bulls with it. Undefined when nothing. */
export function targetNotice(target: BreedingTarget | undefined, passing: number): string | undefined {
	if (!target) return undefined;

	const notes = [
		target.service_code &&
			`${target.name} está en servicio (${target.service_code}): ${passing === 1 ? 'queda' : 'quedan'} con los toros, sin entrar al servicio.`,
		!target.same_paddock &&
			target.paddock_name &&
			`${passing === 1 ? 'Va' : `Las ${passing} van`} a figurar en el potrero ${target.paddock_name}.`
	].filter(Boolean);

	return notes.length > 0 ? notes.join(' ') : undefined;
}

/** What is missing to send the answer. Validated on click. */
export function breedingProblems(question: BreedingQuestion, draft: BreedingDraft): BreedingErrors {
	const problems: BreedingErrors = {};

	if (draft.answer === null) return { answer: 'Elegí cómo pasan a Cría.' };

	if (draft.answer === 'EXISTING_BATCH' && !question.targets.some((target) => target.id === draft.targetBatchId)) {
		problems.target_batch_id = 'Elegí el lote de Cría.';
	}

	if (draft.answer === 'NEW_BATCH' && draft.newBatchName.trim() === '')
		problems.new_batch_name = 'Poné el nombre del lote nuevo.';

	if (movesAnimals(draft.answer)) {
		const passing = passingFemales(question, draft).length;

		if (passing === 0) problems.caravan_ids = 'Elegí al menos una que pase a Cría.';

		if (passing > 0 && passing < question.females.length && draft.rest === null) {
			problems.rest = 'Elegí qué pasa con las que no pasan a Cría.';
		}
	}

	if (asksReplacement(question, draft) > 0 && draft.toReplacement === null) {
		problems.to_replacement = 'Elegí si quedan como futuras madres.';
	}

	return problems;
}

export function breedingPayload(question: BreedingQuestion, draft: BreedingDraft): BreedingStepPayload {
	const passing = passingFemales(question, draft);
	const some = movesAnimals(draft.answer) && passing.length < question.females.length;

	return {
		batch_id: question.batch_id,
		answer: draft.answer!,
		target_batch_id: draft.answer === 'EXISTING_BATCH' ? draft.targetBatchId : null,
		new_batch_name: draft.answer === 'NEW_BATCH' ? draft.newBatchName.trim() : null,
		caravan_ids: some ? passing.map((female) => female.caravan_id) : null,
		rest: some ? draft.rest : null,
		to_replacement: asksReplacement(question, draft) > 0 ? draft.toReplacement : null
	};
}

/** Who else becomes Cría with the whole batch, told before it is chosen. */
export function wholeBatchHelp({ not_pregnant, castrated_males }: BreedingQuestion): string {
	return [
		'Nadie cambia de lote ni de potrero.',
		not_pregnant === 1 && 'La que no está preñada también pasa.',
		not_pregnant > 1 && `Las ${not_pregnant} que no están preñadas también pasan.`,
		castrated_males === 1 && 'También pasa 1 macho castrado.',
		castrated_males > 1 && `También pasan ${castrated_males} machos castrados.`
	]
		.filter(Boolean)
		.join(' ');
}
