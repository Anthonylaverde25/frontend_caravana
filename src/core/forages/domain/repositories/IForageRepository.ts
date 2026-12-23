import { Forage, ForageDraft } from '../entities/Forage';

export interface IForageRepository {
	list(): Promise<Forage[]>;
	create(draft: ForageDraft): Promise<Forage>;
	update(id: number, draft: ForageDraft): Promise<Forage>;
	setActive(id: number, active: boolean): Promise<Forage>;
}
