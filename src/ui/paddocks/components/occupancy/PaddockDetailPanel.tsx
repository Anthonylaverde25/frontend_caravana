import { useEffect, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { LooseBatch, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import MalesAtRiskNotice from '@/ui/herd/components/males-at-risk/MalesAtRiskNotice';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { PaddockServiceBadge } from './PaddockServiceLine';
import BringBatchesDialog from '../bring/BringBatchesDialog';
import PaddockDetailHeader from './PaddockDetailHeader';
import PaddockHeaderActions from './PaddockHeaderActions';
import PaddockSectionTabs, { type PaddockSection } from './PaddockSectionTabs';
import PaddockDetailStats from './PaddockDetailStats';
import PaddockServingBulls from './PaddockServingBulls';
import PaddockDetailBatches from './PaddockDetailBatches';
import PaddockDetailMovements from './PaddockDetailMovements';

interface PaddockDetailPanelProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	/** Batches in no paddock today, the empty ones included. */
	looseBatches: LooseBatch[];
	canMove: boolean;
	canStartService: boolean;
	canWeigh: boolean;
	actions: HerdNavigatorActions;
}

/** Right-hand detail workspace for the paddock currently selected in the sidebar. */
export default function PaddockDetailPanel({
	paddock,
	batchesById,
	looseBatches,
	canMove,
	canStartService,
	canWeigh,
	actions
}: PaddockDetailPanelProps) {
	const [section, setSection] = useState<PaddockSection>('batches');
	const [creatingBatch, setCreatingBatch] = useState(false);
	const [bringing, setBringing] = useState(false);

	useEffect(() => {
		setSection('batches');
		setCreatingBatch(false);
		setBringing(false);
	}, [paddock.id]);

	return (
		<Box sx={{ position: 'relative', height: '100%' }}>
			{paddock.service && <PaddockServiceBadge service={paddock.service} />}

			<Box
				sx={{
					height: '100%',
					overflowY: 'auto',
					bgcolor: 'background.paper',
					borderRadius: { xs: '0 0 7px 7px', md: '0 7px 7px 0' }
				}}
			>
				<PaddockDetailHeader
					paddock={paddock}
					actions={
						<PaddockHeaderActions
							paddock={paddock}
							looseCount={looseBatches.length}
							canMove={canMove}
							canStartService={canStartService}
							canWeigh={canWeigh}
							onNewBatch={() => setCreatingBatch(true)}
							onBringBatches={() => setBringing(true)}
							onReleaseBulls={() => actions.releaseBulls(paddock)}
							onRotate={() => actions.rotate(paddock)}
							onWeigh={() => actions.weighPaddock(paddock)}
							onRecordWater={actions.recordWater}
						/>
					}
				/>

				<PaddockDetailStats paddock={paddock} />
				<PaddockServingBulls paddock={paddock} />

				{paddock.openIncidents.length > 0 && (
					<Stack
						spacing={1}
						sx={{ px: 3, pt: 2 }}
					>
						{paddock.openIncidents.map((incident) => (
							<ServiceIncidentCard
								key={incident.id}
								incident={incident}
								readOnly={!canMove}
							/>
						))}
					</Stack>
				)}

				<MalesAtRiskNotice
					paddockId={paddock.id}
					batchOf={(id) => batchesById.get(id)}
				/>

				<PaddockSectionTabs
					value={section}
					batchCount={paddock.batches.length}
					onChange={setSection}
				/>

				{section === 'batches' ? (
					<>
						<PaddockDetailBatches
							paddock={paddock}
							batchesById={batchesById}
							canMove={canMove}
							canStartService={canStartService}
							actions={actions}
						/>

						{paddock.notes && (
							<Box sx={{ px: 3, pt: 0.5, pb: 3 }}>
								<Typography
									sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', mb: 0.5 }}
								>
									Notas
								</Typography>
								<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
									{paddock.notes}
								</Typography>
							</Box>
						)}
					</>
				) : (
					<PaddockDetailMovements paddockId={paddock.id} />
				)}
			</Box>

			<CreateBatchDialog
				open={creatingBatch}
				onClose={() => setCreatingBatch(false)}
				paddock={paddock}
			/>
			{bringing && (
				<BringBatchesDialog
					paddock={paddock}
					batches={looseBatches}
					onClose={() => setBringing(false)}
				/>
			)}
		</Box>
	);
}
