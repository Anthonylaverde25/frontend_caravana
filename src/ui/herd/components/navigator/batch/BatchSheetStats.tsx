import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { BatchCategoryCount, BatchOverview } from '@/core/batches/domain/entities/BatchOverview';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import SheetStatStrip, { SheetStat } from '../SheetStatStrip';
import { categoryTitle, sexBreakdown } from '@/core/batches/domain/rules/categorySexes';
import { categoryAverageLabel, formatDate, formatKg, hasMixedWeights, RECENT_COUNT } from '../../../utils/herdFormat';

/** The figure is already the value of the stat: its hint only adds the sexes of the calves. */
const mainLabel = (category: BatchCategoryCount) =>
	sexBreakdown(category).length > 0 ? categoryAverageLabel(category) : categoryTitle(category);

const num = (n: number) => n.toLocaleString('es-AR');

/**
 * The batch in four figures: head by category, mass and last weighing, the average of its main
 * category (a mixed batch's overall average describes no animal), and its sex split.
 */
export function BatchSheetStats({ batch, overview }: { batch: Batch; overview: BatchOverview | undefined }) {
	// Same query as the /herd overview aside: served from its cache when it is warm.
	const { data: recent } = useCaravansSummary({ batchId: batch.id, sort: 'recent', perPage: RECENT_COUNT });
	const categories = [...(overview?.category_composition ?? [])].sort((a, b) => b.count - a.count);
	const weighed = categories.filter((c) => c.average_weight !== null);
	const lastArrival = recent?.data[0]?.batch_assigned_at ?? null;
	const lastWeighing = overview?.last_weighing_date ?? null;

	let average: SheetStat = {
		label: 'Peso promedio',
		value: formatKg(batch.current_weight),
		hint: weighed[0] ? mainLabel(weighed[0]) : null
	};

	if (hasMixedWeights(batch) && weighed.length > 0) {
		const [main, ...rest] = weighed;
		average = {
			label: 'Peso promedio',
			value: formatKg(main.average_weight),
			hint: [
				mainLabel(main),
				...rest.map(categoryAverageLabel)
			].join(' · ')
		};
	}

	const stats: SheetStat[] = [
		{
			label: 'Cabezas',
			value: num(batch.head_count),
			hint: categories.map((c) => `${c.count} ${(c.name ?? 'sin categoría').toLowerCase()}`).join(' · ') || null
		},
		{
			label: 'Kg totales',
			value: formatKg(batch.total_weight),
			hint: lastWeighing ? `Último pesaje ${formatDate(lastWeighing)}` : 'Sin pesajes'
		},
		average,
		{
			label: 'Composición',
			value: overview ? `${num(overview.sex_composition.H)} H · ${num(overview.sex_composition.M)} M` : '—',
			hint: lastArrival ? `Último ingreso ${formatDate(lastArrival)}` : null
		}
	];

	return <SheetStatStrip stats={stats} />;
}

export default BatchSheetStats;
