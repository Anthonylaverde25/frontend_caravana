import axiosInstance from '@/utils/axios';
import { Forage, ForageDraft, ForageFamily, ForageLifeCycle } from '../../domain/entities/Forage';
import { IForageRepository } from '../../domain/repositories/IForageRepository';

interface RawForage {
	id: number;
	name: string;
	scientific_name: string | null;
	family: ForageFamily;
	family_label: string;
	life_cycle: ForageLifeCycle;
	life_cycle_label: string;
	is_active: boolean;
}

const toForage = (raw: RawForage): Forage => ({
	id: raw.id,
	name: raw.name,
	scientificName: raw.scientific_name ?? null,
	family: raw.family,
	familyLabel: raw.family_label,
	lifeCycle: raw.life_cycle,
	lifeCycleLabel: raw.life_cycle_label,
	isActive: raw.is_active
});

const toPayload = (draft: ForageDraft) => ({
	name: draft.name.trim(),
	scientific_name: draft.scientificName.trim() || null,
	family: draft.family || null,
	life_cycle: draft.lifeCycle || null
});

export class ApiForageRepository implements IForageRepository {
	async list(): Promise<Forage[]> {
		const response = await axiosInstance.get<RawForage[]>('/forages');
		return response.data.map(toForage);
	}

	async create(draft: ForageDraft): Promise<Forage> {
		const response = await axiosInstance.post<RawForage>('/forages', toPayload(draft));
		return toForage(response.data);
	}

	async update(id: number, draft: ForageDraft): Promise<Forage> {
		const response = await axiosInstance.patch<RawForage>(`/forages/${id}`, toPayload(draft));
		return toForage(response.data);
	}

	async setActive(id: number, active: boolean): Promise<Forage> {
		const response = await axiosInstance.patch<RawForage>(`/forages/${id}/active`, { is_active: active });
		return toForage(response.data);
	}
}
