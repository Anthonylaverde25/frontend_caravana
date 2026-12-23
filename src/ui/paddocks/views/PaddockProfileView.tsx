import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import HerdBatchSection from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { paddockProfilePath, PADDOCKS_TABLE_ROUTE } from '@/ui/ximon/ximonRoutes';
import BringBatchesDialog from '../components/bring/BringBatchesDialog';
import RegisterCoverDialog from '../components/cover/RegisterCoverDialog';
import PaddockBatchDialogs from '../components/occupancy/PaddockBatchDialogs';
import { addBatchItems, wholePaddockItems } from '../components/occupancy/paddockMenuItems';
import PaddockBatchesTab from '../components/profile/PaddockBatchesTab';
import PaddockLandUseTab from '../components/profile/PaddockLandUseTab';
import PaddockMovementsTab from '../components/profile/PaddockMovementsTab';
import PaddockNovelties, { usePaddockNoveltyCount } from '../components/profile/PaddockNovelties';
import PaddockProfileActions from '../components/profile/PaddockProfileActions';
import PaddockProfileTabs, { paddockTabs, type PaddockTab } from '../components/profile/PaddockProfileTabs';
import PaddockSummaryTab from '../components/profile/PaddockSummaryTab';

/** /paddocks-2/:paddockId, under evaluation: the page of one paddock, on the mould of the batch page. */
export default function PaddockProfileView() {
	const navigate = useNavigate();
	const { paddockId } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const [dialog, setDialog] = useState<'create' | 'bring' | 'land-use' | null>(null);

	const { data, isLoading, isError } = usePaddockOccupancy();
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const can = useCan();
	const canMove = can(Permission.HERD_BATCHES_WRITE);
	const canStartService = can(Permission.BREEDING_SERVICES_WRITE);
	const canWeigh = can(Permission.HERD_WEIGHINGS_WRITE);
	const actions = useHerdNavigatorActions();

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b.provider_id == null) : []),
		[batchData]
	);
	const batchesById = useMemo(() => new Map(ownBatches.map((b) => [b.id, b])), [ownBatches]);
	const paddock = data?.paddocks.find((p) => p.id === Number(paddockId)) ?? null;
	const noveltyCount = usePaddockNoveltyCount(paddock);

	const showTab = (next: PaddockTab) => setSearchParams({ tab: next }, { replace: true });

	if (isLoading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
				<CircularProgress />
			</Box>
		);
	}

	if (!data || !paddock) {
		return (
			<Stack
				alignItems="center"
				spacing={2}
				sx={{ p: 8 }}
			>
				<Typography variant="h6">
					{isError ? 'No se pudieron cargar los potreros.' : 'No se encontró el potrero.'}
				</Typography>
				<Button
					variant="contained"
					onClick={() => navigate(PADDOCKS_TABLE_ROUTE)}
				>
					Volver a Potreros
				</Button>
			</Stack>
		);
	}

	const tab = paddockTabs(paddock.kind).find((key) => key === searchParams.get('tab')) ?? 'summary';
	const looseBatches = [...data.withoutPaddock, ...data.emptyWithoutPaddock];
	const canRelease = canStartService && !paddock.service && paddock.batches.some((b) => b.females > 0);
	const weigh = () => actions.weighPaddock(paddock);
	const registerUse = () => setDialog('land-use');
	const novelties =
		noveltyCount > 0 ? (
			<PaddockNovelties
				paddock={paddock}
				batchesById={batchesById}
				canMove={canMove}
				canStartService={canStartService}
			/>
		) : null;

	return (
		<ViewLayout
			title={paddock.name}
			className=""
			breadcrumbs={[
				{ title: 'Potreros', url: PADDOCKS_TABLE_ROUTE },
				{ title: paddock.name, url: paddockProfilePath(paddock.id) }
			]}
			actions={
				<PaddockProfileActions
					addItems={addBatchItems({
						looseCount: looseBatches.length,
						canMove,
						onNewBatch: () => setDialog('create'),
						onBringBatches: () => setDialog('bring')
					})}
					paddockItems={wholePaddockItems({
						paddock,
						canMove,
						canWeigh,
						onRotate: () => actions.rotate(paddock),
						onWeigh: weigh
					})}
					onReleaseBulls={canRelease ? () => actions.releaseBulls(paddock) : null}
				/>
			}
			subHeader={
				<PaddockProfileTabs
					kind={paddock.kind}
					value={tab}
					counts={{ novelties: noveltyCount, batches: paddock.batches.length }}
					onChange={showTab}
				/>
			}
		>
			{tab === 'summary' && (
				<PaddockSummaryTab
					paddock={paddock}
					novelties={novelties}
					onWeigh={canWeigh && paddock.heads > 0 ? weigh : null}
					onRegisterUse={canMove ? registerUse : null}
					onShowTab={showTab}
				/>
			)}
			{tab === 'novelties' && (
				<>
					<HerdBatchSection title="Novedades del potrero">
						{!novelties && (
							<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
								No hay novedades en este potrero.
							</Typography>
						)}
					</HerdBatchSection>
					{novelties && <Box sx={{ borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>{novelties}</Box>}
				</>
			)}
			{tab === 'batches' && (
				<PaddockBatchesTab
					paddock={paddock}
					batchesById={batchesById}
					canMove={canMove}
					canStartService={canStartService}
					actions={actions}
				/>
			)}
			{tab === 'movements' && <PaddockMovementsTab paddockId={paddock.id} />}
			{tab === 'land-use' && (
				<PaddockLandUseTab
					paddock={paddock}
					canWrite={canMove}
					onRegister={registerUse}
				/>
			)}

			<CreateBatchDialog
				open={dialog === 'create'}
				onClose={() => setDialog(null)}
				paddock={paddock}
			/>
			{dialog === 'bring' && (
				<BringBatchesDialog
					paddock={paddock}
					batches={looseBatches}
					onClose={() => setDialog(null)}
				/>
			)}
			{dialog === 'land-use' && (
				<RegisterCoverDialog
					paddock={paddock}
					current={paddock.currentCover}
					onClose={() => setDialog(null)}
				/>
			)}
			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
		</ViewLayout>
	);
}
