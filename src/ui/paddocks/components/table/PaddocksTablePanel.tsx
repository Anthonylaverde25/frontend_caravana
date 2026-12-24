import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Skeleton, Stack } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import PaddockBatchDialogs from '../occupancy/PaddockBatchDialogs';
import { sortPaddocks } from '../occupancy/sortPaddocks';
import LooseBatchesLine from './LooseBatchesLine';
import PaddockDrawer from './PaddockDrawer';
import PaddocksTable from './PaddocksTable';
import PaddocksTableToolbar from './PaddocksTableToolbar';
import {
	hasEnvironment,
	inState,
	type PaddockEnvironmentFilterValue,
	type PaddockSort,
	type PaddockStateFilter,
	searchPaddocks,
	sortByColumn
} from './paddockTableModel';
import { useOriginState } from '@/hooks/useBackUrl';

/** URL param of the paddock whose drawer is open: it survives a reload and can be shared. */
const PADDOCK_PARAM = 'paddock';

/** The paddocks as a table with its search and filters: a row opens its drawer, the name its page. */
export default function PaddocksTablePanel() {
	const [searchParams, setSearchParams] = useSearchParams();
	// The page of the paddock goes back to the screen this table is in.
	const origin = useOriginState();
	const [search, setSearch] = useState('');
	const [state, setState] = useState<PaddockStateFilter>('ALL');
	const [environment, setEnvironment] = useState<PaddockEnvironmentFilterValue>('ALL');
	const [sort, setSort] = useState<PaddockSort | null>(null);

	const { data, isLoading, isError } = usePaddockOccupancy();
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const actions = useHerdNavigatorActions();

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b.provider_id == null) : []),
		[batchData]
	);
	const found = useMemo(
		() => searchPaddocks(sortPaddocks(data?.paddocks ?? []), search).filter((p) => hasEnvironment(p, environment)),
		[data, search, environment]
	);
	const visible = useMemo(
		() =>
			sortByColumn(
				found.filter((p) => inState(p, state)),
				sort
			),
		[found, state, sort]
	);
	const openId = Number(searchParams.get(PADDOCK_PARAM));
	const openPaddock = data?.paddocks.find((p) => p.id === openId) ?? null;
	const showPaddock = (paddockId: number | null) =>
		setSearchParams(
			(params) => {
				if (paddockId === null) params.delete(PADDOCK_PARAM);
				else params.set(PADDOCK_PARAM, String(paddockId));

				return params;
			},
			{ replace: true }
		);
	const occupied = found.filter((p) => p.isOccupied).length;

	if (isLoading) {
		return (
			<Skeleton
				variant="rounded"
				height={520}
			/>
		);
	}

	if (isError || !data) {
		return <Alert severity="error">No se pudieron cargar los potreros.</Alert>;
	}

	if (data.paddocks.length === 0) {
		return (
			<Alert
				severity="info"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				Todavía no hay potreros. Cargalos en Configuración → Potreros.
			</Alert>
		);
	}

	return (
		<>
			<Stack spacing={1.75}>
				<PaddocksTableToolbar
					search={search}
					onSearch={setSearch}
					state={state}
					onState={setState}
					environment={environment}
					onEnvironment={setEnvironment}
					counts={{ ALL: found.length, OCCUPIED: occupied, FREE: found.length - occupied }}
				/>
				<PaddocksTable
					paddocks={visible}
					sort={sort}
					onSort={setSort}
					from={origin.from}
					onOpen={showPaddock}
				/>
				<LooseBatchesLine
					batches={data.withoutPaddock}
					canMove={canMove}
					onPlace={(batch) => actions.move({ id: batch.id, name: batch.name, currentPaddock: null })}
				/>
			</Stack>
			<PaddockDrawer
				paddock={openPaddock}
				overview={data}
				actions={actions}
				onClose={() => showPaddock(null)}
			/>
			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
		</>
	);
}
