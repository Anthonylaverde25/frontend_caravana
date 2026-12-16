interface AnimalLike {
	sex: 'M' | 'H' | null;
	category_name: string | null;
	category: string | null;
	is_reproductive_category?: boolean | null;
	/** Her record of birth; null when she has no mother on record. */
	lineage: { is_nursing?: boolean | null } | null;
}

export interface OutOfServiceReason {
	label: string;
	/** A female the bulls could still reach if she stays with them: the review of the place asks about her. */
	exposed: boolean;
}

/**
 * Why an animal that is not a female of a breeding category takes no part in a service, in the
 * words of the review of the place (App\Core\Services\PaddockOccupancyPolicy::unfitReason). A calf
 * is at foot only when her record says so. Null for a female the service may take.
 */
export const outOfServiceReason = (animal: AnimalLike): OutOfServiceReason | null => {
	const category = animal.category_name ?? animal.category;

	if (animal.sex !== 'H') return { label: category ?? 'Macho', exposed: false };

	if (animal.is_reproductive_category !== false) return null;

	if (!animal.lineage) return { label: 'Ternera sin madre registrada', exposed: true };

	return animal.lineage.is_nursing
		? { label: 'Ternera al pie', exposed: false }
		: { label: 'Ternera destetada', exposed: true };
};
