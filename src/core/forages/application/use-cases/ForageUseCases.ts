import { Forage, ForageDraft } from '../../domain/entities/Forage';
import { IForageRepository } from '../../domain/repositories/IForageRepository';

/** Adds a forage (null id) or corrects one; the backend answers each field. */
export class SaveForageUseCase {
	constructor(private repository: IForageRepository) {}

	execute(id: number | null, draft: ForageDraft): Promise<Forage> {
		return id === null ? this.repository.create(draft) : this.repository.update(id, draft);
	}
}

/** Switches a forage on or off for the selectors; the paddocks that have it keep it. */
export class SetForageActiveUseCase {
	constructor(private repository: IForageRepository) {}

	execute(id: number, active: boolean): Promise<Forage> {
		return this.repository.setActive(id, active);
	}
}
