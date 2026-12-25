import { useState } from 'react';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';

/** Names that still read at a glance; more than these are counted, and unfold. */
const READABLE = 2;

/** The last batches of an empty paddock: the ones that left on its last day in use. */
export default function PaddockMapLastBatches({ paddockId, leftOn }: { paddockId: number; leftOn: string }) {
	const { data: stays } = usePaddockHistory(paddockId);
	const [open, setOpen] = useState(false);
	const names = [
		...new Set((stays ?? []).filter((s) => s.leftOn === leftOn).map((s) => s.batchName ?? 'Lote sin nombre'))
	];
	const folds = names.length > READABLE;

	return names.length === 0 ? null : (
		<DrawerFact
			icon="heroicons-outline:rectangle-stack"
			label={names.length > 1 ? 'Últimos lotes' : 'Último lote'}
			value={folds && !open ? `${names.length} lotes` : names.join(', ')}
			detail={`Hasta el ${formatDate(leftOn)}`}
			action={
				folds && (
					<DrawerAction
						label={open ? 'Ocultar los nombres' : 'Ver los nombres'}
						text={open ? 'Ocultar' : 'Ver'}
						onClick={() => setOpen(!open)}
					/>
				)
			}
		/>
	);
}
