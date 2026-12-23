import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import HerdHubSubheader, { HerdHubTabKey } from '../components/HerdHubSubheader';
import HerdView from './HerdView';
import HerdNavigatorView from './HerdNavigatorView';
import PaddocksView from '@/ui/paddocks/views/PaddocksView';
import ActivitiesView from '@/ui/activities/views/ActivitiesView';
import CaravansMovements from '@/app/(control-panel)/livestock/records/CaravansMovements';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { TRANSFER_BATCH_PARAM, TRANSFER_MODE_PARAM } from '@/ui/activities/hooks/useActivityTransferRoute';

/**
 * HerdHubView Component
 * Consolidated Hub for Hacienda Propia, Production Sheets & Livestock Traceability:
 * - Tab 1: Lotes & Caravanas (Herd batches holding cattle, and quick intake)
 * - Tab 2: Lotes Vacíos (Own batches holding 0 head)
 * - Tab 3: Planilla de Producción (Zootechnical stages: Cría, Recría, Invernada)
 * - Tab 4: Historial de Movimientos (Chronological traceability audit ledger)
 */
interface HerdHubViewProps {
	/** «Lotes & Caravanas» as the expandable list (/herd) or as paddocks beside a detail sheet (/herd-b2). */
	batchesLayout?: 'list' | 'navigator';
}

export default function HerdHubView({ batchesLayout = 'list' }: HerdHubViewProps = {}) {
	const [searchParams, setSearchParams] = useSearchParams();
	const { data: batches } = useBatches(undefined, undefined, 'own');

	const ownBatches = useMemo(
		() => (Array.isArray(batches) ? batches.filter((b) => b && b.provider_id == null) : []),
		[batches]
	);

	// While the batches load the tab counts stay hidden: a "0" would read as a fact.
	const isLoaded = Array.isArray(batches);
	const stockedCount = useMemo(
		() => (isLoaded ? ownBatches.filter((b) => b.head_count > 0).length : undefined),
		[isLoaded, ownBatches]
	);
	const emptyCount = useMemo(
		() => (isLoaded ? ownBatches.filter((b) => b.head_count <= 0).length : undefined),
		[isLoaded, ownBatches]
	);

	const activeTab: HerdHubTabKey = useMemo(() => {
		const rawTab = searchParams.get('tab');

		if (
			rawTab === 'production' ||
			rawTab === 'movements' ||
			rawTab === 'empty-batches' ||
			rawTab === 'paddocks' ||
			rawTab === 'batches'
		) {
			return rawTab;
		}

		// Also support legacy ?tab=activities gracefully
		if (rawTab === 'activities') {
			return 'production';
		}

		return 'batches';
	}, [searchParams]);

	const handleTabChange = (nextTab: HerdHubTabKey) => {
		const next = new URLSearchParams(searchParams);
		// The transfer modal belongs to the production tab: leaving the tab closes it.
		next.delete(TRANSFER_BATCH_PARAM);
		next.delete(TRANSFER_MODE_PARAM);

		// The paddock selected in «Lotes & Caravanas» must not open its drawer in «Potreros».
		if (nextTab === 'paddocks') next.delete('paddock');

		if (nextTab === 'batches') {
			next.delete('tab');
		} else {
			next.set('tab', nextTab);
		}

		setSearchParams(next, { replace: true });
	};

	const subHeader = (
		<HerdHubSubheader
			activeTab={activeTab}
			onTabChange={handleTabChange}
			stockedCount={stockedCount}
			emptyCount={emptyCount}
		/>
	);

	if (activeTab === 'production') {
		return <ActivitiesView subHeader={subHeader} />;
	}

	if (activeTab === 'movements') {
		return (
			<CaravansMovements
				subHeader={subHeader}
				hideBackButton
			/>
		);
	}

	if (activeTab === 'paddocks') {
		return <PaddocksView subHeader={subHeader} />;
	}

	if (activeTab === 'empty-batches') {
		return (
			<HerdView
				subHeader={subHeader}
				emptyBatchesOnly
			/>
		);
	}

	if (batchesLayout === 'navigator') {
		return <HerdNavigatorView subHeader={subHeader} />;
	}

	return (
		<HerdView
			subHeader={subHeader}
			stockedBatchesOnly
		/>
	);
}
