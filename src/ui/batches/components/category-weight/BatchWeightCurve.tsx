import { useBatchCategoryWeightSeries } from '@/features/batches/hooks/useBatchCategoryWeightSeries';
import { hasMixedWeights } from '@/ui/herd/utils/herdFormat';
import { BatchWeightChart, WeightRecord } from '../BatchWeightChart';
import { BatchCategoryWeightChart } from './BatchCategoryWeightChart';

interface BatchWeightCurveProps {
	batch: { id?: number | string | null; weighed_category_count?: number | null };
	history: WeightRecord[];
	height?: number | string;
}

/** The curve a batch can honestly draw: one line per category, or per sex of the calves, when there are several. */
export function BatchWeightCurve({ batch, history, height }: BatchWeightCurveProps) {
	const { data: points = [] } = useBatchCategoryWeightSeries(Number(batch.id));
	const curves = new Set(points.map((point) => `${point.category_id}:${point.sex}`)).size;

	return hasMixedWeights(batch) || curves > 1 ? (
		<BatchCategoryWeightChart batchId={Number(batch.id)} height={height} />
	) : (
		<BatchWeightChart data={history} height={height} />
	);
}

export default BatchWeightCurve;
