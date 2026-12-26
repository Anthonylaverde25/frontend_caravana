import type { BirthOrder } from '../../domain/entities/BirthOrder';
import type { BirthOrderStart } from '../../domain/entities/BirthOrderStart';
import type { IBirthOrderRepository } from '../../domain/repositories/IBirthOrderRepository';
import { toOrderPayload } from '../../domain/rules/birthOrderStart';

export type SavingStep = 'create' | 'update' | 'issue';

export interface SaveBirthOrderInput {
	start: BirthOrderStart;
	/** The draft being edited, when there is one. */
	draftId: number | null;
	issue: boolean;
	/** Each step as soon as it is written: the one after it may still fail. */
	onSaved: (step: SavingStep, order: BirthOrder) => void;
}

/**
 * Saves an order as a draft, or issues it. A new one is created already issued; a draft is saved
 * and then issued, so when only issuing it fails the changes stay saved.
 */
export class SaveBirthOrderUseCase {
	constructor(private readonly repository: IBirthOrderRepository) {}

	/** Answers the id of the order. */
	async execute({ start, draftId, issue, onSaved }: SaveBirthOrderInput): Promise<number> {
		if (draftId === null) {
			const created = await this.repository.create(toOrderPayload(start, issue));
			onSaved('create', created);

			return created.id;
		}

		const draft = await this.repository.update(draftId, toOrderPayload(start, false));
		onSaved('update', draft);

		if (issue) onSaved('issue', await this.repository.issue(draft.id));

		return draft.id;
	}
}
