import React, { forwardRef, useEffect, useMemo, useState } from 'react';
import { Box, Button, Dialog, Slide, Stack } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import { useSnackbar } from 'notistack';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import ActivityTransferSourceCard, {
	type TransferSourceBatch
} from '../../components/activity-transfer/ActivityTransferSourceCard';
import ActivityTransferCategoryCard from '../../components/activity-transfer/ActivityTransferCategoryCard';
import ActivityTransferDestinationCard from '../../components/activity-transfer/ActivityTransferDestinationCard';
import ActivityTransferAnimalsPanel from '../../components/activity-transfer/ActivityTransferAnimalsPanel';
import RowBatchCreateDialog, { type BatchCreateRequest } from '../../components/activity-transfer/RowBatchCreateDialog';
import { useTransferTargets } from '../../components/activity-transfer/useTransferTargets';
import { useTransferAssignments } from '../../components/activity-transfer/useTransferAssignments';
import { useActivityTransferSubmit } from '../../components/activity-transfer/useActivityTransferSubmit';
import {
	countByCategory,
	countBySex,
	filterTransferRows,
	toTransferRows,
	type TransferSexFilter
} from '../../components/activity-transfer/activityTransfer';
import ConfirmActivityTransferDialog from './ConfirmActivityTransferDialog';

const SlideUp = forwardRef(function SlideUp(
	props: TransitionProps & { children: React.ReactElement },
	ref: React.Ref<unknown>
) {
	return (
		<Slide
			direction="up"
			ref={ref}
			{...props}
		/>
	);
});

interface ActivityTransferDialogProps {
	open: boolean;
	onClose: () => void;
	/** Source batch, as shown on the production sheet, with the activity it belongs to. */
	batch: TransferSourceBatch | null;
}

/**
 * "Transferir entre actividades": the animals of one batch, every tagged one already ticked, each with
 * its target category and its own destination batch (the batch decides the activity). One transfer
 * order is made per destination activity, registered now or issued. A batch never changes activity.
 */
export default function ActivityTransferDialog({ open, onClose, batch }: ActivityTransferDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const { activeCompanyId } = useCompany();
	const { data: caravans = [], isLoading } = useCaravans(open ? activeCompanyId : null, 'own');

	const [search, setSearch] = useState('');
	const [sex, setSex] = useState<TransferSexFilter>('ALL');
	const [chosen, setChosen] = useState<Set<number>>(new Set());
	const [seeded, setSeeded] = useState(false);
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	/** The animals a batch is being created for: one from its cell, several from the bulk bar. */
	const [createRequest, setCreateRequest] = useState<BatchCreateRequest | null>(null);

	const rows = useMemo(() => (batch ? toTransferRows(caravans, batch.id) : []), [caravans, batch]);
	const visible = useMemo(() => filterTransferRows(rows, search, sex), [rows, search, sex]);
	const sexCounts = useMemo(() => countBySex(rows), [rows]);
	const selectableCount = useMemo(() => rows.filter((r) => r.tagged).length, [rows]);
	const categories = useMemo(() => countByCategory(rows, chosen), [rows, chosen]);
	const targets = useTransferTargets(rows, open, batch?.id);
	const destination = useTransferAssignments({
		rows,
		chosen,
		targets: targets.targets,
		open,
		sourceBatchId: batch?.id,
		sourceActivityId: batch?.activityId
	});
	const submit = useActivityTransferSubmit({
		sourceBatchId: batch?.id ?? 0,
		moving: destination.moving,
		assignments: destination.assignments,
		activities: destination.totals.activities,
		targets: targets.targets,
		onDone: () => {
			setIsConfirmOpen(false);
			onClose();
		}
	});
	useEffect(() => {
		if (!open) return;

		setSearch('');
		setSex('ALL');
		setChosen(new Set());
		setSeeded(false);
		setIsConfirmOpen(false);
		setCreateRequest(null);
	}, [open, batch?.id]);

	// The whole batch is the usual move: every tagged animal starts ticked.
	useEffect(() => {
		if (!open || seeded || isLoading) return;

		setChosen(new Set(rows.filter((r) => r.tagged).map((r) => r.id)));
		setSeeded(true);
	}, [open, seeded, isLoading, rows]);

	const setMany = (ids: number[], on: boolean) =>
		setChosen((prev) => {
			const next = new Set(prev);
			ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
			return next;
		});

	/** Moving needs every ticked animal with its batch; that is checked on click, never by disabling. */
	const whenReady = (action: () => void) => () => {
		if (destination.moving.length === 0) {
			enqueueSnackbar('Elegí al menos un animal para transferir.', { variant: 'warning' });
			return;
		}

		if (!destination.ready) {
			enqueueSnackbar(`${destination.totals.missing} animal(es) sin lote destino: elegilo en su celda.`, {
				variant: 'warning'
			});
			return;
		}

		action();
	};

	if (!batch) return null;

	return (
		<Dialog
			fullScreen
			open={open}
			onClose={onClose}
			TransitionComponent={SlideUp}
			PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}
		>
			<FullScreenEntryBar
				title="Transferir entre actividades"
				subtitle={`Animales de ${batch.name}: la categoría destino y el lote destino de cada uno.`}
				primaryLabel={`Transferir ${destination.moving.length} animal(es)`}
				primaryIcon="heroicons-outline:arrows-right-left"
				busy={submit.busy}
				onClose={onClose}
				onPrimary={whenReady(() => setIsConfirmOpen(true))}
				secondaryAction={
					<Button
						color="inherit"
						variant="outlined"
						disabled={submit.busy}
						onClick={whenReady(submit.issueOrders)}
						sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px' }}
					>
						Emitir orden
					</Button>
				}
			/>

			<Box
				sx={{
					flex: 1,
					minHeight: 0,
					overflow: 'auto',
					p: { xs: 2, md: 3 },
					display: 'grid',
					gridTemplateColumns: { xs: '1fr', lg: '340px minmax(0, 1fr)' },
					gap: 2.5,
					alignItems: 'start'
				}}
			>
				<Stack spacing={2.5}>
					<ActivityTransferSourceCard
						batch={batch}
						headCount={rows.length}
					/>
					<ActivityTransferCategoryCard categories={categories} />
					<ActivityTransferDestinationCard totals={destination.totals} />
				</Stack>

				<ActivityTransferAnimalsPanel
					rows={rows}
					visible={visible}
					isLoading={isLoading}
					chosen={chosen}
					onSetMany={setMany}
					onClearChosen={() => setChosen(new Set())}
					search={search}
					onSearchChange={setSearch}
					sex={sex}
					onSexChange={setSex}
					sexCounts={sexCounts}
					selectableCount={selectableCount}
					targets={targets}
					destination={destination}
					onCreateBatch={setCreateRequest}
				/>
			</Box>

			<RowBatchCreateDialog
				request={createRequest}
				onClose={() => setCreateRequest(null)}
				onCreated={(ids, ref) => destination.assign(ids, ref)}
			/>

			<ConfirmActivityTransferDialog
				open={isConfirmOpen}
				busy={submit.busy}
				sourceName={batch.name}
				activities={destination.totals.activities}
				categoryChanges={submit.categoryChanges}
				onClose={() => setIsConfirmOpen(false)}
				onConfirm={submit.transferNow}
			/>
		</Dialog>
	);
}
