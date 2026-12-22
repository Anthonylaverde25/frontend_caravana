import type { Batch } from '@/core/batches/domain/entities/Batch';
import {
	EMPTY_VALUE,
	formatDate,
	formatKg,
	formatPercent,
	hasMixedWeights,
	headBreakdownHint
} from '../../../utils/herdFormat';
import HerdFigureGrid from './HerdFigureGrid';

interface HerdBatchKpiRowProps {
	batch: Batch;
	lastWeighingDate: string | null | undefined;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(date: string | null | undefined): string {
	if (!date) return 'Sin pesajes';

	const days = Math.floor((Date.now() - new Date(date).getTime()) / DAY_MS);

	return days <= 0 ? 'hoy' : `hace ${days} ${days === 1 ? 'día' : 'días'}`;
}

/**
 * The figures a batch is read by, in a row split by hairlines. A mixed batch has no average: it
 * describes no animal, so each category shows its own in the composition. Bulls on service count
 * as head and nowhere else: every weight below describes the herd.
 */
export function HerdBatchKpiRow({ batch, lastWeighingDate }: HerdBatchKpiRowProps) {
	const caravans = batch.caravans_count ?? 0;
	const herdCaravans = batch.herd_caravans_count;
	const weighed = batch.weighed_count ?? 0;

	const figures = [
		{
			label: 'Cabezas',
			value: String(batch.head_count ?? 0),
			hint: batch.bulls_on_service_count > 0 ? headBreakdownHint(batch) : `${caravans} caravanas`
		},
		...(hasMixedWeights(batch)
			? []
			: [
					{
						label: 'Peso promedio',
						value: formatKg(weighed > 0 ? batch.current_weight : null),
						hint: 'por cabeza pesada'
					}
				]),
		{
			label: 'Kilos totales',
			value: formatKg(weighed > 0 ? batch.total_weight : null, 0),
			hint: `sobre ${weighed} ${weighed === 1 ? 'cabeza pesada' : 'cabezas pesadas'}`
		},
		{
			label: 'Pesadas',
			value: formatPercent(weighed, herdCaravans),
			hint: herdCaravans > 0 ? `${weighed} de ${herdCaravans}` : EMPTY_VALUE
		},
		{ label: 'Último pesaje', value: formatDate(lastWeighingDate), hint: daysAgo(lastWeighingDate) }
	];

	return <HerdFigureGrid figures={figures} />;
}

export default HerdBatchKpiRow;
