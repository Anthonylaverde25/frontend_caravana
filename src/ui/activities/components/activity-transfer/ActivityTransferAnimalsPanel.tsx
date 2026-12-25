import { Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { withItsCalves, type TransferAnimalRow, type TransferSexFilter } from './activityTransfer';
import ActivityTransferToolbar from './ActivityTransferToolbar';
import ActivityTransferBulkBar from './ActivityTransferBulkBar';
import ActivityTransferAnimalsGrid from './ActivityTransferAnimalsGrid';
import type { BatchCreateRequest } from './RowBatchCreateDialog';
import { groupOfRow } from './transferGroups';
import { useBulkDecisions } from './useBulkDecisions';
import type { useTransferAssignments } from './useTransferAssignments';
import type { useTransferTargets } from './useTransferTargets';
import type { ChuteRowProps } from './ActivityTransferAnimalRow';
import PasteCaravansField from '@/components/paste-caravans/PasteCaravansField';

interface ActivityTransferAnimalsPanelProps {
	rows: TransferAnimalRow[];
	/** The rows on screen, after the sex filter and the search. */
	visible: TransferAnimalRow[];
	isLoading: boolean;
	chosen: Set<number>;
	onSetMany: (ids: number[], on: boolean) => void;
	onClearChosen: () => void;
	search: string;
	onSearchChange: (value: string) => void;
	sex: TransferSexFilter;
	onSexChange: (value: TransferSexFilter) => void;
	sexCounts: Record<TransferSexFilter, number>;
	selectableCount: number;
	targets: ReturnType<typeof useTransferTargets>;
	destination: ReturnType<typeof useTransferAssignments>;
	/** Opens "Crear lote nuevo" for one animal (its cell) or for the ticked ones on screen. */
	onCreateBatch: (request: BatchCreateRequest) => void;
	/** The category is decided at the chute. */
	atChute: boolean;
	/** Registering: the chute cells of each row, and a pasted list ticks what moved. */
	chuteOf?: (row: TransferAnimalRow) => ChuteRowProps;
}

/**
 * "4. Animales a transferir": filters, the bulk bar that decides for every ticked animal on screen,
 * and the grid where each animal keeps its own target category and destination batch.
 */
export default function ActivityTransferAnimalsPanel({
	rows,
	visible,
	isLoading,
	chosen,
	onSetMany,
	onClearChosen,
	search,
	onSearchChange,
	sex,
	onSexChange,
	sexCounts,
	selectableCount,
	targets,
	destination,
	onCreateBatch,
	atChute,
	chuteOf
}: ActivityTransferAnimalsPanelProps) {
	const bulk = useBulkDecisions({
		rows,
		visible,
		chosen,
		targets: targets.targets,
		targetOptionsByRow: targets.optionsByRow,
		setTarget: targets.setTarget,
		optionsFor: destination.optionsFor,
		assign: destination.assign
	});

	const createForRow = (caravanId: number) => {
		const row = rows.find((r) => r.id === caravanId);

		if (row) onCreateBatch({ caravanIds: [row.id], groups: withItsCalves(rows, row).map((r) => groupOfRow(r, targets.targets)) });
	};

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px', minWidth: 0 }}
		>
			<Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>
				{chuteOf ? '5. Animales que se movieron' : '4. Animales a transferir'}
			</Typography>
			<Stack spacing={1.5}>
				<ActivityTransferToolbar
					search={search}
					onSearchChange={onSearchChange}
					sex={sex}
					onSexChange={onSexChange}
					sexCounts={sexCounts}
					selectedCount={chosen.size}
					totalCount={selectableCount}
					onMarkVisible={() =>
						onSetMany(
							visible.filter((r) => r.tagged).map((r) => r.id),
							true
						)
					}
					onClear={onClearChosen}
				/>

				{chuteOf && (
					<PasteCaravansField
						caravans={rows.filter((r) => r.tagged).map((r) => ({ id: r.id, identification: r.tag }))}
						selectedIds={[...chosen]}
						onSelectionChange={(ids) => onSetMany(ids, true)}
					/>
				)}

				<ActivityTransferBulkBar
					count={bulk.count}
					sex={sex}
					filtered={search.trim() !== ''}
					categoryOptions={bulk.categoryOptions}
					batchOptions={bulk.batchOptions}
					onCategory={bulk.applyCategory}
					onBatch={bulk.applyBatch}
					onCreateBatch={() => onCreateBatch({ caravanIds: bulk.ids, groups: bulk.groups })}
					atChute={atChute}
				/>

				{isLoading ? (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
						<CircularProgress size={28} />
					</Box>
				) : (
					<ActivityTransferAnimalsGrid
						rows={visible}
						chosen={chosen}
						filtered={search.trim() !== '' || sex !== 'ALL'}
						onSetMany={onSetMany}
						targetOptions={targets.optionsByRow}
						targets={targets.targets}
						onTargetChange={targets.setTarget}
						destinationOptions={destination.optionsByRow}
						assignments={destination.assignments}
						onDestinationChange={(id, ref) => destination.assign([id], ref)}
						onDestinationCreate={createForRow}
						atChute={atChute}
						chuteOf={chuteOf}
						maxHeight={{ xs: 480, lg: 'calc(var(--page-height, 100vh) - 320px)' }}
					/>
				)}
			</Stack>
		</Paper>
	);
}
