import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Alert, Box, Skeleton, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import HomeViewSwitcher from '@/ui/home/components/HomeViewSwitcher';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import PaddocksLayoutToggle, { type PaddocksLayout } from '../components/map/PaddocksLayoutToggle';
import PaddocksMapPanel from '../components/map/PaddocksMapPanel';
import PaddockBatchDialogs from '../components/occupancy/PaddockBatchDialogs';
import PaddocksHeaderKpis from '../components/occupancy/PaddocksHeaderKpis';
import { sortPaddocks } from '../components/occupancy/sortPaddocks';
import LooseBatchesLine from '../components/table/LooseBatchesLine';
import PaddocksTable from '../components/table/PaddocksTable';
import PaddocksTableToolbar from '../components/table/PaddocksTableToolbar';
import {
	inState,
	type PaddockSort,
	type PaddockStateFilter,
	searchPaddocks,
	sortByColumn
} from '../components/table/paddockTableModel';

/** URL param that keeps the chosen layout on reload and when sharing the link. */
const LAYOUT_PARAM = 'layout';

/** /paddocks-2, under evaluation: the paddocks as a table (or the map); a row opens its page. */
export default function PaddocksTableView() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const layout: PaddocksLayout = searchParams.get(LAYOUT_PARAM) === 'map' ? 'map' : 'list';
	const [search, setSearch] = useState('');
	const [state, setState] = useState<PaddockStateFilter>('ALL');
	const [sort, setSort] = useState<PaddockSort | null>(null);

	const { data, isLoading, isError } = usePaddockOccupancy();
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const actions = useHerdNavigatorActions();

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b.provider_id == null) : []),
		[batchData]
	);
	const stocked = useMemo(() => ownBatches.filter((b) => b.head_count > 0), [ownBatches]);
	const found = useMemo(() => searchPaddocks(sortPaddocks(data?.paddocks ?? []), search), [data, search]);
	const visible = useMemo(
		() =>
			sortByColumn(
				found.filter((p) => inState(p, state)),
				sort
			),
		[found, state, sort]
	);
	const occupied = found.filter((p) => p.isOccupied).length;

	const changeLayout = (next: PaddocksLayout) => {
		const params = new URLSearchParams(searchParams);

		if (next === 'map') params.set(LAYOUT_PARAM, 'map');
		else params.delete(LAYOUT_PARAM);

		setSearchParams(params, { replace: true });
	};

	const list = () => {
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
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					Todavía no hay potreros. Cargalos en Configuración → Potreros.
				</Alert>
			);
		}

		return (
			<Stack spacing={1.75}>
				<PaddocksTableToolbar
					search={search}
					onSearch={setSearch}
					state={state}
					onState={setState}
					counts={{ ALL: found.length, OCCUPIED: occupied, FREE: found.length - occupied }}
				/>
				<PaddocksTable
					paddocks={visible}
					sort={sort}
					onSort={setSort}
					onOpen={(id) => navigate(paddockProfilePath(id))}
				/>
				<LooseBatchesLine
					batches={data.withoutPaddock}
					canMove={canMove}
					onPlace={(batch) => actions.move({ id: batch.id, name: batch.name, currentPaddock: null })}
				/>
			</Stack>
		);
	};

	const layoutToggle = (
		<PaddocksLayoutToggle
			value={layout}
			onChange={changeLayout}
		/>
	);

	if (layout === 'map') {
		return (
			<ViewLayout
				showHeader={false}
				scroll="content"
				className="p-0 sm:p-0"
			>
				<PaddocksMapPanel
					layoutToggle={layoutToggle}
					leading={<HomeViewSwitcher />}
				/>
			</ViewLayout>
		);
	}

	return (
		<ViewLayout
			showHeader={false}
			className="p-0 sm:p-0"
		>
			<HomeViewHeader actions={<PaddocksHeaderKpis batches={stocked} />} />
			<Box
				component="main"
				sx={{ p: { xs: 2, sm: 3 } }}
			>
				<Stack
					direction="row"
					alignItems="flex-end"
					justifyContent="space-between"
					spacing={2}
					sx={{ mb: 2 }}
				>
					<Box>
						<Typography
							component="h1"
							sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '1.05rem' }}
						>
							Potreros
						</Typography>
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Qué lotes hay en cada potrero, desde cuándo, y cuánto descansan los vacíos.
						</Typography>
					</Box>
					{layoutToggle}
				</Stack>
				{list()}
			</Box>
			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
		</ViewLayout>
	);
}
