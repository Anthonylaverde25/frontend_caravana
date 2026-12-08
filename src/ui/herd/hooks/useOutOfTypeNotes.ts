import { useMemo } from 'react';
import { useAnimalsOutOfBatchType } from '@/features/batches/hooks/useAnimalsOutOfBatchType';

/**
 * The caravans of a batch that its type does not receive, by id, with the reason as it reads in a
 * tooltip ("Novillitos de Recría no recibe Novillo. Lo recibe: lote recria novillo 2027."). Empty for
 * the unassigned caravans, which have no batch type.
 */
export function useOutOfTypeNotes(batchId: number | null): Map<number, string> {
	const { data: rows = [] } = useAnimalsOutOfBatchType(batchId ?? undefined, batchId != null);

	return useMemo(() => {
		if (batchId == null) return new Map<number, string>();

		return new Map(
			rows.map((row) => {
				const receivers = row.batches_that_receive_it.map((b) => b.name);
				const where =
					receivers.length > 0
						? ` Lo ${receivers.length === 1 ? 'recibe' : 'reciben'}: ${receivers.join(', ')}.`
						: ' Ningún lote activo lo recibe todavía.';

				return [row.caravan_id, `${row.batch_type_name} no recibe ${row.category}.${where}`];
			})
		);
	}, [rows, batchId]);
}
