import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Paper, Skeleton, Stack } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import CreateBatchDialog from 'src/ui/batches/components/CreateBatchDialog';
import HerdCaravanSearch from '../components/search/HerdCaravanSearch';
import HerdKpiStrip from '../components/list/HerdKpiStrip';
import HerdNavigatorPane from '../components/navigator/HerdNavigatorPane';
import HerdNavigatorDetail from '../components/navigator/HerdNavigatorDetail';
import HerdNavigatorDialogs from '../components/navigator/HerdNavigatorDialogs';
import { useHerdCaravanDialogs } from '../hooks/useHerdCaravanDialogs';
import { useHerdNavigatorActions } from '../hooks/useHerdNavigatorActions';
import { useHerdNavigatorSelection } from '../hooks/useHerdNavigatorSelection';

/**
 * Hacienda Propia, design B2: the paddocks with their batches on the left, and on the right the
 * paddock (its service and rotation) or the batch (its work and caravans). Opening one never
 * stretches the list. Same actions and dialogs as /herd.
 */
export default function HerdNavigatorView({ subHeader }: { subHeader?: React.ReactNode }) {
	const [isCreateBatchOpen, setIsCreateBatchOpen] = useState(false);
	const can = useCan();
	const caravanDialogs = useHerdCaravanDialogs();
	const actions = useHerdNavigatorActions();
	const { selection, selectPaddock, selectBatch } = useHerdNavigatorSelection();
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const { data: occupancy } = usePaddockOccupancy();
	const batches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null) : []),
		[batchData]
	);
	const stocked = useMemo(() => batches.filter((b) => b.head_count > 0), [batches]);
	const activityOf = useCallback((id: number) => batches.find((b) => b.id === id)?.activity_name ?? null, [batches]);

	// With nothing chosen, the sheet opens on the paddock occupied longest: the next one to rotate.
	useEffect(() => {
		if (selection || !occupancy) return;

		const first = [...occupancy.paddocks]
			.filter((p) => p.isOccupied)
			.sort((a, b) => (b.daysOccupied ?? 0) - (a.daysOccupied ?? 0))[0];

		if (first) selectPaddock(first.id);
	}, [selection, occupancy, selectPaddock]);

	return (
		<ViewLayout
			title="Hacienda Propia"
			subtitle="Tus potreros con sus lotes, y al lado el que elijas."
			subHeader={subHeader}
			actions={
				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={1.5}
					alignItems={{ xs: 'stretch', md: 'center' }}
				>
					<HerdCaravanSearch />
					<Button
						variant="text"
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:tag</FuseSvgIcon>}
						onClick={() => caravanDialogs.openCreate()}
						sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
					>
						Insertar caravana
					</Button>
					<Button
						variant="contained"
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
						onClick={() => setIsCreateBatchOpen(true)}
						sx={{
							bgcolor: 'primary.main',
							borderRadius: '6px',
							px: 3,
							fontWeight: 700,
							textTransform: 'none'
						}}
					>
						Nuevo lote
					</Button>
				</Stack>
			}
		>
			<Box
				component="main"
				sx={{ p: { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', gap: 2 }}
			>
				<HerdKpiStrip batches={stocked} />
				{!occupancy || !batchData ? (
					<Skeleton
						variant="rounded"
						height={560}
					/>
				) : (
					<Paper
						elevation={0}
						sx={{
							display: 'flex',
							flexWrap: 'wrap',
							border: 1,
							borderColor: 'divider',
							borderRadius: '10px',
							overflow: 'hidden'
						}}
					>
						<Box
							// Full border values per breakpoint: a responsive shorthand alone resets the color to currentColor.
							sx={(theme) => ({
								flex: '1 1 300px',
								bgcolor: 'background.default',
								borderBottom: `1px solid ${theme.palette.divider}`,
								maxHeight: 420,
								[theme.breakpoints.up('md')]: {
									maxWidth: 340,
									borderBottom: 'none',
									borderRight: `1px solid ${theme.palette.divider}`,
									height: 'calc(var(--page-height, 100vh) - 300px)',
									minHeight: 520,
									maxHeight: 'none'
								}
							})}
						>
							<HerdNavigatorPane
								occupancy={occupancy}
								activityOf={activityOf}
								selection={selection}
								onSelectPaddock={selectPaddock}
								onSelectBatch={selectBatch}
							/>
						</Box>
						<Box sx={{ flex: '999 1 560px', minWidth: 0 }}>
							<HerdNavigatorDetail
								selection={selection}
								occupancy={occupancy}
								batches={batches}
								activityOf={activityOf}
								canMove={can(Permission.HERD_BATCHES_WRITE)}
								canStartService={can(Permission.BREEDING_SERVICES_WRITE)}
								actions={actions}
								caravanDialogs={caravanDialogs}
								onSelectPaddock={selectPaddock}
								onSelectBatch={selectBatch}
							/>
						</Box>
					</Paper>
				)}
			</Box>
			<HerdNavigatorDialogs
				actions={actions}
				caravanDialogs={caravanDialogs}
				batches={batches}
			/>
			<CreateBatchDialog
				open={isCreateBatchOpen}
				onClose={() => setIsCreateBatchOpen(false)}
			/>
		</ViewLayout>
	);
}
