export type DehorningStatus = 'DEHORNED' | 'NOT_RECORDED';

export type DehorningMethod =
	| 'CAUSTIC_PASTE'
	| 'HOT_IRON'
	| 'GUILLOTINE'
	| 'SAW_WIRE'
	| 'SURGICAL'
	| 'TIPPING'
	| 'OTHER';

export const DEHORNING_METHOD_LABELS: Record<DehorningMethod, string> = {
	CAUSTIC_PASTE: 'Pasta cáustica / desbotone',
	HOT_IRON: 'Termocauterio / hierro caliente',
	GUILLOTINE: 'Guillotina / descornadora',
	SAW_WIRE: 'Sierra / alambre obstétrico',
	SURGICAL: 'Quirúrgico',
	TIPPING: 'Despunte',
	OTHER: 'Otro'
};

export const DEHORNING_STATUS_LABELS: Record<DehorningStatus, string> = {
	DEHORNED: 'Descornado',
	NOT_RECORDED: 'Sin descorne registrado'
};

export interface DehorningRecord {
	id: number;
	dehorned_on: string;
	method: DehorningMethod | null;
	method_label: string | null;
	notes: string | null;
	category_id: number | null;
	category_code: string | null;
	category_name: string | null;
	voided_at?: string | null;
	void_reason?: string | null;
}

export interface DehorningCandidate {
	id: number;
	identification: string | null;
	caravan_number?: string | null;
	tag_number?: string | null;
	visual_tag: string | null;
	category_id: number | null;
	category_code: string | null;
	category_name: string | null;
	birth_date: string | null;
	age_months: number | null;
	is_nursing: boolean;
	castration_status: string | null;
	castration_status_label: string | null;
	preselected: boolean;
}

export interface DehorningCandidates {
	candidates: DehorningCandidate[];
}

export interface RegisterDehorningItemPayload {
	caravan_id: number;
}

export interface RegisterDehorningPayload {
	dehorned_on: string;
	method: DehorningMethod | null;
	notes: string | null;
	items: RegisterDehorningItemPayload[];
}
