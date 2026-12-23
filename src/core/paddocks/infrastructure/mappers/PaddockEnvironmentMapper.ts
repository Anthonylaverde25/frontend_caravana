import type {
	PaddockEnvironment,
	PaddockEnvironmentCode,
	PaddockEnvironmentDraft
} from '../../domain/entities/PaddockEnvironment';

export interface RawPaddockEnvironment {
	environment: PaddockEnvironmentCode;
	label: string;
	area_ha: string | null;
}

export const PaddockEnvironmentMapper = {
	environment: (raw: RawPaddockEnvironment): PaddockEnvironment => ({
		environment: raw.environment,
		label: raw.label,
		areaHa: raw.area_ha
	}),

	drafts: (drafts: PaddockEnvironmentDraft[]) => ({
		environments: drafts.map((d) => ({ environment: d.environment, area_ha: d.areaHa }))
	})
};
