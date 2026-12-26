import type { WeaningDeclaration } from '../../domain/entities/WeaningDeclaration';
import type { WeaningOrder } from '../../domain/entities/WeaningOrder';
import type { IWeaningOrderRepository } from '../../domain/repositories/IWeaningOrderRepository';
import { orderPayloadOf } from '../../domain/rules/weaningPayloads';

export type SavingStep = 'create' | 'update' | 'issue';

export interface SaveWeaningOrderInput {
	declaration: WeaningDeclaration;
	/** The draft being edited, when there is one. */
	draftId: number | null;
	issue: boolean;
	/** Each step as soon as it is written: the one after it may still fail. */
	onSaved: (step: SavingStep, order: WeaningOrder) => void;
}

/**
 * Saves an order as a draft, or issues it. A new one is created already issued; a draft is saved
 * and then issued, so when only issuing it fails the changes stay saved.
 */
export class SaveWeaningOrderUseCase {
	constructor(private readonly repository: IWeaningOrderRepository) {}

	/** Answers the id of the order. */
	async execute({ declaration, draftId, issue, onSaved }: SaveWeaningOrderInput): Promise<number> {
		if (draftId === null) {
			const created = await this.repository.create(orderPayloadOf(declaration, issue));
			onSaved('create', created);

			return created.id;
		}

		const draft = await this.repository.update(draftId, orderPayloadOf(declaration, false));
		onSaved('update', draft);

		if (issue) onSaved('issue', await this.repository.issue(draft.id));

		return draft.id;
	}
}
