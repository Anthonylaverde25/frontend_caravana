import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { PaddockHeaderMenuItem } from './PaddockHeaderMenu';

interface AddBatchOptions {
	/** Batches that could be brought in: they are in no paddock today. */
	looseCount: number;
	canMove: boolean;
	onNewBatch: () => void;
	onBringBatches: () => void;
}

/** «Agregar lote»: the ways a batch gets into the paddock. */
export function addBatchItems({
	looseCount,
	canMove,
	onNewBatch,
	onBringBatches
}: AddBatchOptions): PaddockHeaderMenuItem[] {
	if (!canMove) return [];

	return [
		{
			label: 'Nuevo lote',
			detail: 'Se crea en este potrero',
			icon: 'heroicons-outline:plus',
			onSelect: onNewBatch
		},
		...(looseCount > 0
			? [
					{
						label: `Traer lotes sin potrero (${looseCount})`,
						detail: 'Lotes que ya existen',
						icon: 'heroicons-outline:arrow-left-end-on-rectangle',
						onSelect: onBringBatches
					}
				]
			: [])
	];
}

interface WholePaddockOptions {
	paddock: PaddockOccupancy;
	canMove: boolean;
	canWeigh: boolean;
	onRotate: () => void;
	onWeigh: () => void;
}

/** What is done to the paddock as a whole: rotate it, weigh it. */
export function wholePaddockItems({
	paddock,
	canMove,
	canWeigh,
	onRotate,
	onWeigh
}: WholePaddockOptions): PaddockHeaderMenuItem[] {
	const several = paddock.batches.length > 1;

	return [
		...(canMove && paddock.batches.length > 0
			? [
					{
						label: several ? 'Rotar completo' : 'Rotar',
						detail: several ? 'Todos los lotes a otro potrero' : 'El lote a otro potrero',
						icon: 'heroicons-outline:arrows-right-left',
						onSelect: onRotate
					}
				]
			: []),
		...(canWeigh && paddock.heads > 0
			? [
					{
						label: 'Pesar potrero',
						detail: 'Todos los lotes en una pasada',
						icon: 'heroicons-outline:scale',
						onSelect: onWeigh
					}
				]
			: [])
	];
}

/** Females inside and no service running: bulls may go in. */
export const canReceiveBulls = (paddock: PaddockOccupancy): boolean =>
	!paddock.service && paddock.batches.some((batch) => batch.females > 0);

/** «Soltar toros», where a service can start. */
export function releaseBullsItems(
	paddock: PaddockOccupancy,
	canStartService: boolean,
	onReleaseBulls: () => void
): PaddockHeaderMenuItem[] {
	if (!canStartService || !canReceiveBulls(paddock)) return [];

	return [
		{
			label: 'Soltar toros',
			detail: 'Empieza el servicio en este potrero',
			icon: 'heroicons-outline:heart',
			onSelect: onReleaseBulls
		}
	];
}
