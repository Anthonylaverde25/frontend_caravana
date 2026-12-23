import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import type { PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { paddockProfilePath, PADDOCKS_ROUTE } from '@/ui/ximon/ximonRoutes';
import BringBatchesDialog from '../components/bring/BringBatchesDialog';
import RegisterCoverDialog from '../components/cover/RegisterCoverDialog';
import PaddockEnvironmentsDialog from '../components/environment/PaddockEnvironmentsDialog';
import PaddockBatchDialogs from '../components/occupancy/PaddockBatchDialogs';
import { addBatchItems, wholePaddockItems } from '../components/occupancy/paddockMenuItems';
import PaddockBatchesTab from '../components/profile/PaddockBatchesTab';
import PaddockLandTab from '../components/profile/PaddockLandTab';
import PaddockMovementsTab from '../components/profile/PaddockMovementsTab';
import PaddockNovelties from '../components/profile/PaddockNovelties';
import PaddockProfileActions from '../components/profile/PaddockProfileActions';
import PaddockProfileTabs, { paddockTabs, type PaddockTab } from '../components/profile/PaddockProfileTabs';
import { rotationAdvice } from '../components/profile/paddockProfileModel';
import PaddockStatus from '../components/profile/PaddockStatus';
import PaddockSummaryTab from '../components/profile/PaddockSummaryTab';
import { waterloggingItems } from '../components/waterlogging/waterloggingRequests';
import { useBackUrl } from '@/hooks/useBackUrl';

/** /paddocks/:paddockId: the page of one paddock, on the mould of the batch page. */
export default function PaddockProfileView() {
	const navigate = useNavigate();
	const { paddockId } = useParams();
	const location = useLocation();
	const backUrl = useBackUrl(PADDOCKS_ROUTE);
	const [searchParams, setSearchParams] = useSearchParams();
	const [dialog, setDialog] = useState<'create' | 'bring' | 'land-use' | 'environments' | null>(null);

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

	const showTab = (next: PaddockTab) => setSearchParams({ tab: next }, { replace: true, state: location.state });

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
					onClick={() => navigate(backUrl)}
				>
					Volver a Potreros
				</Button>
			</Stack>
		);
	}

	const tab = paddockTabs(paddock.kind).find((key) => key === searchParams.get('tab')) ?? 'summary';
	const looseBatches = [...data.withoutPaddock, ...data.emptyWithoutPaddock];
	const canRelease = canStartService && !paddock.service && paddock.batches.some((b) => b.females > 0);
	const weigh = canWeigh && paddock.heads > 0 ? () => actions.weighPaddock(paddock) : null;
	const rotate = canMove && paddock.batches.length > 0 ? () => actions.rotate(paddock) : null;
	const advice = rotationAdvice(paddock, data.paddocks);
	const registerUse = () => setDialog('land-use');
	const editEnvironments = () => setDialog('environments');
	const moveBatch = ({ id, name, since }: PaddockOccupant) =>
		actions.move({ id, name, currentPaddock: { id: paddock.id, name: paddock.name, kind: paddock.kind, since } });

	return (
		<ViewLayout
			title={paddock.name}
			titleAddon={<PaddockStatus paddock={paddock} />}
			className=""
			backUrl={backUrl}
			breadcrumbs={[
				{ title: 'Potreros', url: backUrl },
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
					paddockItems={[
						// «Rotar» has its own button.
						...wholePaddockItems({
							paddock,
							canMove: false,
							canWeigh,
							onRotate: () => actions.rotate(paddock),
							onWeigh: () => actions.weighPaddock(paddock)
						}),
						...waterloggingItems(paddock, canMove, actions.recordWater)
					]}
					onRotate={advice && tab === 'summary' ? null : rotate}
					onReleaseBulls={canRelease ? () => actions.releaseBulls(paddock) : null}
				/>
			}
			subHeader={
				<PaddockProfileTabs
					kind={paddock.kind}
					value={tab}
					counts={{ batches: paddock.batches.length }}
					onChange={showTab}
				/>
			}
		>
			{tab === 'summary' && (
				<PaddockSummaryTab
					paddock={paddock}
					advice={advice}
					novelties={
						<PaddockNovelties
							paddock={paddock}
							batchesById={batchesById}
							canMove={canMove}
						/>
					}
					loose={data.withoutPaddock}
					canWrite={canMove}
					canStartService={canStartService}
					onWeigh={weigh}
					onRotate={rotate}
					onMoveBatch={canMove ? moveBatch : null}
					onBring={canMove ? () => setDialog('bring') : null}
					onRegisterUse={canMove ? registerUse : null}
					onEditEnvironments={canMove ? editEnvironments : null}
					onRecordWater={canMove ? actions.recordWater : null}
					onOpenMap={() => navigate(`${PADDOCKS_ROUTE}?layout=map&paddock=${paddock.id}`)}
					onShowTab={showTab}
				/>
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
			{tab === 'land' && (
				<PaddockLandTab
					paddock={paddock}
					canWrite={canMove}
					onRegisterUse={registerUse}
					onEditEnvironments={editEnvironments}
					onRecordWater={actions.recordWater}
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
			{dialog === 'environments' && (
				<PaddockEnvironmentsDialog
					paddock={paddock}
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
