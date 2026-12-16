/** Why a male that is not castrated deserves a look beside females. */
export type MaleExposureStatus = 'CAN_SERVE' | 'SOON' | 'AGE_UNKNOWN';

/**
 * A male that is not castrated and lives today with females he could get pregnant
 * (GET /batches/males-at-risk): same paddock, or same batch when it is in none.
 */
export interface MaleAtRisk {
	caravan_id: number;
	identification: string;
	category: string | null;
	status: MaleExposureStatus;
	birth_date: string | null;
	age_months: number | null;
	/** The day he reaches the company's age of service; null when his birth is unknown. */
	serves_from: string | null;
	service_age_months: number;
	batch_id: number;
	batch_name: string;
	paddock_id: number | null;
	paddock_name: string | null;
	/** Females he could get pregnant, in every batch he lives with. */
	females: number;
	female_batches: { id: number; name: string; females: number }[];
}

/** Configuración → Hacienda: from what age a male can serve and how long before to warn. */
export interface MaleServiceAgeSettings {
	service_age_months: number;
	warning_months: number;
}
