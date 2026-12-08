/** Why a person changes a category by hand: the owner's decision, or a load that was wrong. */
export type ManualCategoryChangeCause = 'MANAGEMENT_DECISION' | 'CORRECTION';

export const MANUAL_CATEGORY_CHANGE_CAUSES: { value: ManualCategoryChangeCause; label: string; hint: string }[] = [
	{
		value: 'MANAGEMENT_DECISION',
		label: 'Decisión de manejo',
		hint: 'El animal cambió de categoría: torito a toro, ternero castrado a novillito.'
	},
	{
		value: 'CORRECTION',
		label: 'Corrección de carga',
		hint: 'La categoría se había cargado mal. Permite volver atrás.'
	}
];

/** One category a caravan may take (GET /caravans/{id}/category-options). */
export interface CaravanCategoryOption {
	category_id: number;
	code: string;
	name: string;
	subcategories: { id: number; name: string }[];
	is_current: boolean;
	/** The causes that allow it; empty when it is refused. */
	allowed_as: ManualCategoryChangeCause[];
	/** Allowed only as a load correction (going back in age, a steer loaded wrong). */
	requires_correction: boolean;
	/** What stops it as a management decision. */
	reason: string | null;
}

export interface CaravanCategoryOptions {
	caravan_id: number;
	identification: string;
	sex: 'M' | 'H';
	category_id: number | null;
	category_name: string | null;
	subcategory_id: number | null;
	subcategory_name: string | null;
	castration_status: string | null;
	/** Dead or sold: no category can be given. */
	blocked_reason: string | null;
	options: CaravanCategoryOption[];
}

export interface ChangeCaravanCategoryPayload {
	caravan_ids: number[];
	category_id: number;
	subcategory_id: number | null;
	cause: ManualCategoryChangeCause;
	occurred_on: string;
	notes: string | null;
	/** The batch the animals move to in the same step, when theirs does not receive the new category. */
	target_batch_id?: number | null;
}

export interface ChangeCaravanCategoryResult {
	caravan_id: number;
	identification: string;
	from_category_name: string | null;
	from_subcategory_name: string | null;
	to_category_name: string;
	to_subcategory_name: string | null;
	/** False for an animal that already had that category. */
	changed: boolean;
	/** Where the animal ends, whether it moved there in this step and whether that batch receives it. */
	batch_id: number | null;
	batch_name: string | null;
	moved: boolean;
	fits_batch: boolean;
}
