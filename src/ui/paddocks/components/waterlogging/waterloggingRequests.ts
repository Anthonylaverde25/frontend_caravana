import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { PaddockHeaderMenuItem } from '../occupancy/PaddockHeaderMenu';
import type { WaterloggingRequest } from './WaterloggingDialogs';

/** «Marcar anegado» in a dry paddock; «Ya no tiene agua» and «Corregir» in a waterlogged one. */
export function waterloggingItems(
	paddock: PaddockOccupancy,
	canWrite: boolean,
	onRequest: (request: WaterloggingRequest) => void
): PaddockHeaderMenuItem[] {
	const water = paddock.waterlogging;

	if (!canWrite || paddock.kind === 'PEN') return [];

	if (!water) {
		return [
			{
				label: 'Marcar anegado',
				detail: 'Tiene agua en una parte o en todo',
				icon: 'lucide:droplets',
				onSelect: () => onRequest({ paddock, step: 'mark' })
			}
		];
	}

	return [
		{
			label: 'Ya no tiene agua',
			detail: 'Termina el anegamiento',
			icon: 'heroicons-outline:sun',
			onSelect: () => onRequest({ paddock, step: 'gone', water })
		},
		{
			label: 'Corregir anegamiento',
			detail: 'El agua avanzó, bajó o hay un error',
			icon: 'lucide:droplets',
			onSelect: () => onRequest({ paddock, step: 'correct', water })
		}
	];
}
