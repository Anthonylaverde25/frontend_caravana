import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Permission } from '@/core/access/permissions';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { OccupancyOverview, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import BringBatchesDialog from '../../bring/BringBatchesDialog';
import PaddockBatchDialogs from '../../occupancy/PaddockBatchDialogs';
import MapLayerSwitch from './MapLayerSwitch';
import PaddockMapCard from './PaddockMapCard';
import PaddockMapLegend from './PaddockMapLegend';
import PaddockMapPills from './PaddockMapPills';
import type { PaddockMapLayer } from './paddockPaint';
import { useKeepClearOfCard } from './useKeepClearOfCard';

interface PaddocksMapViewModeProps {
	boundaries: PaddockBoundary[];
	/** The chosen paddock, archived ones included. */
	paddock: Paddock | null;
	overview: OccupancyOverview;
	occupancyById: Map<number, PaddockOccupancy>;
	layer: PaddockMapLayer;
	onLayerChange: (layer: PaddockMapLayer) => void;
	onSelect: (paddockId: number | null) => void;
}

/** «Ver»: labels, legend and the chosen paddock's card, with the same dialogs as the list. */
export default function PaddocksMapViewMode({
	boundaries,
	paddock,
	overview,
	occupancyById,
	layer,
	onLayerChange,
	onSelect
}: PaddocksMapViewModeProps) {
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const actions = useHerdNavigatorActions();
	const [bringingTo, setBringingTo] = useState<PaddockOccupancy | null>(null);
	const [searchParams, setSearchParams] = useSearchParams();

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null) : []),
		[batchData]
	);
	const looseBatches = useMemo(() => [...overview.withoutPaddock, ...overview.emptyWithoutPaddock], [overview]);
	const occupancy = paddock ? (occupancyById.get(paddock.id) ?? null) : null;
	const boundary = paddock ? boundaries.find((b) => b.paddockId === paddock.id) : undefined;

	useKeepClearOfCard(paddock?.id ?? null, boundary?.centroid ?? null);

	/** The full sheet lives in the list layout. */
	const openInList = (paddockId: number) => {
		const params = new URLSearchParams(searchParams);
		params.set('paddock', String(paddockId));
		params.delete('layout');
		setSearchParams(params);
	};

	return (
		<>
			<PaddockMapPills
				boundaries={boundaries}
				occupancyById={occupancyById}
				layer={layer}
				selectedId={paddock?.id ?? null}
				onSelect={onSelect}
			/>
			<MapLayerSwitch
				value={layer}
				onChange={onLayerChange}
			/>
			<PaddockMapLegend layer={layer} />
			{paddock && boundary && (
				<PaddockMapCard
					paddock={paddock}
					occupancy={occupancy}
					drawnBy={boundary.drawnBy}
					canMove={canMove}
					looseCount={looseBatches.length}
					onRotate={() => occupancy && actions.rotate(occupancy)}
					onBring={() => setBringingTo(occupancy)}
					onOpen={() => openInList(paddock.id)}
					onClose={() => onSelect(null)}
				/>
			)}
			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
			{bringingTo && (
				<BringBatchesDialog
					paddock={bringingTo}
					batches={looseBatches}
					onClose={() => setBringingTo(null)}
				/>
			)}
		</>
	);
}
