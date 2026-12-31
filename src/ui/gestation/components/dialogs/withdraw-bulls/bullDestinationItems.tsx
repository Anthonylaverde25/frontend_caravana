import type { ReactNode } from 'react';
import { ListSubheader, MenuItem } from '@mui/material';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';

/**
 * The options of a "Lote de destino" select for bulls: the batches that already hold bulls first,
 * under their own heading. An array, not a component: a MUI select reads its options as children.
 */
export function bullDestinationItems(
	batches: BullDestination[],
	label: (batch: BullDestination) => ReactNode = (batch) => batch.name
): ReactNode[] {
	const groups = [
		{
			title: 'Ya tienen toros',
			batches: batches.filter((batch) => batch.hasBulls)
		},
		{
			title: 'Otros lotes',
			batches: batches.filter((batch) => !batch.hasBulls)
		}
	].filter((group) => group.batches.length > 0);

	return groups.flatMap((group) => [
		...(groups.length > 1
			? [
					<ListSubheader
						key={group.title}
						sx={{ lineHeight: '30px', fontSize: 'min', fontWeight: 600 }}
					>
						{group.title}
					</ListSubheader>
				]
			: []),
		...group.batches.map((batch) => (
			<MenuItem
				key={batch.id}
				value={batch.id}
			>
				{label(batch)}
			</MenuItem>
		))
	]);
}
