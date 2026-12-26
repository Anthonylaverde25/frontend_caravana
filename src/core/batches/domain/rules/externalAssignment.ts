import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { searchableTag } from '@/core/caravans/domain/services/animalLabel';
import type { Batch } from '../entities/Batch';

/** The animals of one purchase batch that match what is being looked for. */
export interface ExternalLot {
	batch: Batch;
	caravans: Caravan[];
}

export interface SupplierLots {
	providerId: number;
	providerName: string;
	lots: ExternalLot[];
	heads: number;
}

export interface ExternalAnimalFilter {
	/** Null: every purchase batch. */
	batchId: number | null;
	search: string;
}

const isOwn = (batch: Batch): boolean => batch.provider_id === null || batch.provider_id === undefined;

/** Where purchased animals can go: the active batches of the company. */
export const ownDestinationBatches = (batches: Batch[]): Batch[] =>
	batches.filter((batch) => isOwn(batch) && batch.is_active);

/** The purchase batches, of one supplier or of all (null). */
export const purchaseBatches = (batches: Batch[], supplierId: number | null): Batch[] =>
	batches.filter((batch) => !isOwn(batch) && (supplierId === null || batch.provider_id === supplierId));

const matches = (caravan: Caravan, batch: Batch, term: string): boolean =>
	searchableTag(caravan).includes(term) ||
	[
		caravan.category_name,
		caravan.subcategory_name,
		caravan.category,
		caravan.breed,
		batch.name,
		batch.provider_name
	].some((word) => word?.toLowerCase().includes(term));

/** Each purchase batch with its animals that match, in the order of the batches; one may have none. */
export function externalLots(batches: Batch[], caravans: Caravan[], filter: ExternalAnimalFilter): ExternalLot[] {
	const term = filter.search.trim().toLowerCase();

	return batches
		.filter((batch) => filter.batchId === null || batch.id === filter.batchId)
		.map((batch) => ({
			batch,
			caravans: caravans.filter(
				(caravan) => caravan.batch_id === batch.id && (term === '' || matches(caravan, batch, term))
			)
		}));
}

/** The lots with animals under their supplier, suppliers by name. */
export function lotsBySupplier(lots: ExternalLot[]): SupplierLots[] {
	const suppliers = new Map<number, SupplierLots>();

	lots.filter((lot) => lot.caravans.length > 0).forEach((lot) => {
		const providerId = lot.batch.provider_id as number;
		const supplier = suppliers.get(providerId) ?? {
			providerId,
			providerName: lot.batch.provider_name || 'Proveedor Externo',
			lots: [],
			heads: 0
		};

		supplier.lots.push(lot);
		supplier.heads += lot.caravans.length;
		suppliers.set(providerId, supplier);
	});

	return [...suppliers.values()].sort((a, b) => a.providerName.localeCompare(b.providerName));
}

/** Marks the whole group, or unmarks it when it was already whole. */
export const toggleGroup = (selected: number[], group: number[]): number[] =>
	group.every((id) => selected.includes(id))
		? selected.filter((id) => !group.includes(id))
		: [...new Set([...selected, ...group])];

export const toggleOne = (selected: number[], id: number): number[] =>
	selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id];
