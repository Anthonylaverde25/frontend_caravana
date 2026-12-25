import React, { forwardRef, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, Dialog, Slide } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import type { TransferSourceBatch } from '../../components/activity-transfer/ActivityTransferSourceCard';
import ActivityTransferSideColumn from '../../components/activity-transfer/ActivityTransferSideColumn';
import ActivityTransferAnimalsPanel from '../../components/activity-transfer/ActivityTransferAnimalsPanel';
import RowBatchCreateDialog, { type BatchCreateRequest } from '../../components/activity-transfer/RowBatchCreateDialog';
import { useTransferTargets } from '../../components/activity-transfer/useTransferTargets';
import { useTransferAssignments } from '../../components/activity-transfer/useTransferAssignments';
import { useActivityTransferSubmit } from '../../components/activity-transfer/useActivityTransferSubmit';
import { useTransferSheetGuards } from '../../components/activity-transfer/useTransferSheetGuards';
import { useRegisterSheet } from '../../components/activity-transfer/chute/useRegisterSheet';
import {
	countByCategory,
	countBySex,
	filterTransferRows,
	toTransferRows,
	withCalvesAtFoot,
	type TransferSexFilter
} from '../../components/activity-transfer/activityTransfer';
import type { TransferSheetMode } from '../../hooks/useActivityTransferRoute';
import BatchEmptyingNotice from '@/ui/paddocks/components/shared/BatchEmptyingNotice';
import DestinationPaddockField, { chosenPaddocks, DestinationPaddockChoices } from '@/ui/paddocks/components/shared/DestinationPaddockField';
import { usePlaceRefilledBatches } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';

/** The existing batches the moving animals go to (a batch created by the transfer has no id yet). */
const destinationIds = (assignments: Record<number, { batchId: number; isNew: boolean }>) =>
	[...new Set(Object.values(assignments).filter((a) => !a.isNew && a.batchId > 0).map((a) => a.batchId))];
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
	/** `register`: the movement already happened; its day and chute data are recorded. */
	mode?: TransferSheetMode;
}

/**
 * "Transferir animales" / "Registrar transferencia": the animals of one batch, each with its target
 * category and its own destination batch (the batch decides the activity, the source's own included).
 * One transfer order per destination activity: issued, moved now, or registered on the day it
 * happened with the chute data. A batch never changes activity.
 */
export default function ActivityTransferDialog({ open, onClose, batch, mode = 'order' }: ActivityTransferDialogProps) {
	const navigate = useNavigate();
	const registering = mode === 'register';
	const { activeCompanyId } = useCompany();
	const { data: caravans = [], isLoading } = useCaravans(open ? activeCompanyId : null, 'own');

	const [search, setSearch] = useState('');
	const [sex, setSex] = useState<TransferSexFilter>('ALL');
	/** The tagged animals the user ticked; an untagged calf comes in with its mother. */
	const [ticked, setTicked] = useState<Set<number>>(new Set());
	const [seeded, setSeeded] = useState(false);
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	/** The animals a batch is being created for: one from its cell, several from the bulk bar. */
	const [createRequest, setCreateRequest] = useState<BatchCreateRequest | null>(null);
	/** The category is decided at the chute: the order is issued without it. */
	const [atChute, setAtChute] = useState(false);
	const [employeeId, setEmployeeId] = useState<number | null>(null);
	/** The paddock chosen for each empty destination batch (P7), written once the animals moved. */
	const [paddockChoices, setPaddockChoices] = useState<DestinationPaddockChoices>({});
	const placeRefilled = usePlaceRefilledBatches();

	const rows = useMemo(() => (batch ? toTransferRows(caravans, batch.id) : []), [caravans, batch]);
	const chosen = useMemo(() => withCalvesAtFoot(rows, ticked), [rows, ticked]);
	const visible = useMemo(() => filterTransferRows(rows, search, sex), [rows, search, sex]);
	const sexCounts = useMemo(() => countBySex(rows), [rows]);
	const selectableCount = useMemo(() => rows.filter((r) => r.tagged || r.motherId !== null).length, [rows]);
	const categories = useMemo(() => countByCategory(rows, chosen), [rows, chosen]);
	const rawTargets = useTransferTargets(rows, open, batch?.id, !registering);
	const rawDestination = useTransferAssignments({
		rows,
		chosen,
		targets: rawTargets.targets,
		open,
		sourceBatchId: batch?.id,
		sourceActivityId: batch?.activityId,
		atChute
	});
	const sheet = useRegisterSheet({
		registering,
		rows,
		open,
		sourceId: batch?.id,
		targets: rawTargets,
		destination: rawDestination
	});
	const { targets, destination } = sheet;
	const submit = useActivityTransferSubmit({
		sourceBatchId: batch?.id ?? 0,
		moving: destination.moving,
		assignments: destination.assignments,
		activities: destination.totals.activities,
		targets: targets.targets,
		atChute,
		employeeId,
		onDone: (orderIds) => {
			setIsConfirmOpen(false);
			void placeRefilled(chosenPaddocks(paddockChoices), sheet.confirmSummary?.movementDate ?? todayIso());

			// A registered movement is a record: it opens, so what was written is seen.
			if (registering && orderIds.length > 0) navigate(`/transfer-orders?orderId=${orderIds[orderIds.length - 1]}`);
			else onClose();
		}
	});
	useEffect(() => {
		if (!open) return;

		setSearch('');
		setSex('ALL');
		setTicked(new Set());
		setSeeded(false);
		setIsConfirmOpen(false);
		setCreateRequest(null);
		setAtChute(false);
		setEmployeeId(null);
		setPaddockChoices({});
	}, [open, batch?.id, mode]);

	// The whole batch is the usual move: every tagged animal starts ticked. A registration says
	// what moved, so it starts with none.
	useEffect(() => {
		if (!open || seeded || isLoading) return;

		setTicked(registering ? new Set() : new Set(rows.filter((r) => r.tagged).map((r) => r.id)));
		setSeeded(true);
	}, [open, seeded, isLoading, rows, registering]);

	const setMany = (ids: number[], on: boolean) =>
		setTicked((prev) => {
			const next = new Set(prev);
			const tagged = new Set(rows.filter((r) => r.tagged).map((r) => r.id));
			ids.filter((id) => tagged.has(id)).forEach((id) => (on ? next.add(id) : next.delete(id)));
			return next;
		});

	const guards = useTransferSheetGuards({
		destination,
		atChute,
		setAtChute,
		openConfirm: () => setIsConfirmOpen(true),
		register: registering ? { facts: sheet.facts, today: sheet.today, invalidRow: sheet.invalidRow } : undefined
	});

	if (!batch) return null;

	const head = destination.moving.length;

	return (
		<Dialog
			fullScreen
			open={open}
			onClose={onClose}
			TransitionComponent={SlideUp}
			PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}
		>
			<FullScreenEntryBar
				title={registering ? 'Registrar transferencia' : 'Transferir animales'}
				subtitle={
					registering
						? `Animales de ${batch.name} que ya se movieron: lote destino, categoría y datos de manga de cada uno.`
						: `Animales de ${batch.name}: la categoría destino y el lote destino de cada uno.`
				}
				primaryLabel={`${registering ? 'Registrar' : 'Transferir'} ${head} animal(es)`}
				primaryIcon={registering ? 'heroicons-outline:clipboard-document-check' : 'heroicons-outline:arrows-right-left'}
				busy={submit.busy}
				onClose={onClose}
				onPrimary={guards.whenReady(registering ? guards.registerNow : guards.transferNow)}
				secondaryAction={
					registering ? undefined : (
						<Button
							color="inherit"
							variant="outlined"
							disabled={submit.busy}
							onClick={guards.whenReady(submit.issueOrders)}
							sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
						>
							Emitir orden
						</Button>
					)
				}
			/>

			<Box
				sx={{
					flex: 1,
					minHeight: 0,
					overflow: 'auto',
					p: { xs: 2, md: 3 },
					display: 'grid',
					gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '340px minmax(0, 1fr)' },
					gap: 2.5,
					alignItems: 'start'
				}}
			>
				<ActivityTransferSideColumn
					batch={batch}
					headCount={rows.length}
					categories={categories}
					totals={destination.totals}
					atChute={atChute}
					onAtChuteChange={registering ? undefined : guards.changeAtChute}
					facts={registering ? { value: sheet.facts, today: sheet.today, onChange: sheet.changeFacts } : undefined}
					assignee={registering ? undefined : { value: employeeId, onChange: setEmployeeId }}
				/>

				<ActivityTransferAnimalsPanel
					rows={rows}
					visible={visible}
					isLoading={isLoading}
					chosen={chosen}
					onSetMany={setMany}
					onClearChosen={() => setTicked(new Set())}
					search={search}
					onSearchChange={setSearch}
					sex={sex}
					onSexChange={setSex}
					sexCounts={sexCounts}
					selectableCount={selectableCount}
					targets={targets}
					destination={destination}
					onCreateBatch={setCreateRequest}
					atChute={atChute}
					chuteOf={sheet.chuteOf}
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
				registered={registering ? sheet.confirmSummary : undefined}
				paddocks={
					<>
						<BatchEmptyingNotice caravanIds={destination.moving.map((r) => r.id)} destinationBatchIds={destinationIds(destination.assignments)} />
						<DestinationPaddockField destinationBatchIds={destinationIds(destination.assignments)} value={paddockChoices} onChange={setPaddockChoices} />
					</>
				}
				onClose={() => setIsConfirmOpen(false)}
				onConfirm={async () => {
					await (registering ? submit.registerNow(sheet.extras) : submit.transferNow());
					// Refused: back to the grid, where the row says why.
					setIsConfirmOpen(false);
				}}
			/>
		</Dialog>
	);
}
