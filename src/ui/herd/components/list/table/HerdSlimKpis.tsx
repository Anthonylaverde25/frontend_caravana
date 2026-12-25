import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import SlimKpiStrip from '@/components/data-table/SlimKpiStrip';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { useOriginState } from '@/hooks/useBackUrl';
import { buildHerdKpiSummary } from '../../../utils/herdKpiSummary';
import { herdBatchPath, UNASSIGNED_BATCH } from '../../../utils/herdFormat';

/** The figures of HerdKpiStrip in one line; «Sin lote» opens the page of the caravans in no batch. */
export default function HerdSlimKpis({ batches }: { batches: Batch[] }) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const { data } = useCaravansSummary({ batchId: UNASSIGNED_BATCH, perPage: 1 });
	const unassignedCount = data?.meta.total ?? 0;
	const { metrics, unassigned } = useMemo(
		() => buildHerdKpiSummary(batches, unassignedCount),
		[batches, unassignedCount]
	);

	return (
		<SlimKpiStrip
			ariaLabel="Resumen"
			items={[
				...metrics.map(({ id, label, value, detail }) => ({ id, label, value, detail })),
				{
					id: unassigned.id,
					label: unassigned.compactLabel,
					value: unassigned.value,
					detail: unassigned.detail,
					attention: unassignedCount > 0,
					onClick:
						unassignedCount > 0
							? () => navigate(herdBatchPath(UNASSIGNED_BATCH), { state: origin })
							: undefined
				}
			]}
		/>
	);
}
