import React, { useMemo, useState } from 'react';
import {
	Alert,
	Button,
	Chip,
	FormControlLabel,
	InputAdornment,
	Stack,
	Switch,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { assessBullRatio, bullRatioChipColor } from '@/core/caravans/domain/rules/assessBullRatio';
import { partitionFitSires, resolveSireAdmission } from '@/core/caravans/domain/rules/resolveSireAdmission';
import type { LotFemales, SelectedBatchState } from '@/core/service-orders/domain/entities/OrderSheet';
import { isMale, lotFemaleCount } from '@/core/service-orders/domain/rules/lotFemales';
import { isFutureDay } from '@/core/service-orders/domain/rules/orderSheetDates';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { type BusyBull, useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import UnfitSiresNote from '@/ui/gestation/components/service-orders/UnfitSiresNote';
import { OrderSheetDetails } from '../useOrderSheetDetails';
import LotBullsGrid from './LotBullsGrid';
import { isPickable } from './lotBullsPicking';
import LotTabs from './LotTabs';
import { useHealthRetirementGate } from '@/ui/gestation/components/service-orders/health-retirement/useHealthRetirementGate';

interface LotBullsPanelProps {
	lots: SelectedBatchState[];
	allCaravans: Caravan[];
	femalesByBatch: Map<number, LotFemales>;
	details: OrderSheetDetails;
}

const NO_BUSY_BULLS = new Map<number, BusyBull>();

/** The bulls of each batch: a bull goes to one batch, and each batch shows its own ratio. */
export const LotBullsPanel: React.FC<LotBullsPanelProps> = ({ lots, allCaravans, femalesByBatch, details }) => {
	const { data: preServiceBulls = [] } = usePreServiceBulls();
	const { data: busyBulls = NO_BUSY_BULLS } = useBusyBulls(true, details.startDate);
	const healthGate = useHealthRetirementGate();
	const planning = isFutureDay(details.startDate);
	const [activeId, setActiveId] = useState(lots[0]?.batchId ?? 0);
	const [search, setSearch] = useState('');
	const active = lots.find((lot) => lot.batchId === activeId) ?? lots[0];
	const activeBatchId = active?.batchId;

	const healthById = useMemo(() => new Map(preServiceBulls.map((b) => [b.caravan_id, b])), [preServiceBulls]);
	// Only fit bulls are offered; the unfit ones are just counted.
	const { fit: males, unfitCount } = useMemo(
		() => partitionFitSires(allCaravans.filter(isMale), healthById),
		[allCaravans, healthById]
	);
	const elsewhere = useMemo(
		() =>
			new Set(
				lots
					.filter((lot) => lot.batchId !== activeBatchId)
					.flatMap((lot) => details.bullsByBatch[lot.batchId] ?? [])
			),
		[lots, activeBatchId, details.bullsByBatch]
	);
	const shown = useMemo(() => {
		const q = search.trim().toLowerCase();

		return males.filter(
			(male) =>
				!elsewhere.has(male.id!) &&
				(q === '' ||
					male.identification?.toLowerCase().includes(q) ||
					male.batch_name?.toLowerCase().includes(q) ||
					male.breed?.toLowerCase().includes(q))
		);
	}, [males, elsewhere, search]);

	if (!active) {
		return (
			<Alert
				severity="info"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				Marcá un lote para elegir sus toros.
			</Alert>
		);
	}

	const selected = details.bullsByBatch[active.batchId] ?? [];
	const femaleCount = lotFemaleCount(active, femalesByBatch.get(active.batchId));
	const { ratio, level, warning } = assessBullRatio(selected.length, femaleCount);
	const aptIds = shown
		.filter((m) => isPickable(resolveSireAdmission(m, healthById.get(m.id!)), busyBulls.get(m.id!), planning))
		.map((m) => m.id!);
	const allApt = aptIds.length > 0 && aptIds.every((id) => selected.includes(id));
	const someApt = aptIds.some((id) => selected.includes(id)) && !allApt;

	// Who left his last service for health is asked about one by one, never marked in bulk.
	const toggleAllApt = () =>
		details.setBullsOf(active.batchId, (prev) =>
			allApt
				? prev.filter((id) => !aptIds.includes(id))
				: [...new Set([...prev, ...aptIds.filter((id) => !healthGate.retiredFor(id))])]
		);

	const toggleBull = (id: number) => {
		if (selected.includes(id)) {
			details.setBullsOf(active.batchId, (prev) => prev.filter((bullId) => bullId !== id));
			return;
		}
		healthGate.guard(id, () => details.setBullsOf(active.batchId, (prev) => (prev.includes(id) ? prev : [...prev, id])));
	};

	return (
		<Stack spacing={1.5}>
			{lots.length > 1 && (
				<LotTabs
					lots={lots}
					value={active.batchId}
					onChange={setActiveId}
					flagged={(id) => (details.bullsByBatch[id] ?? []).length === 0}
				/>
			)}

			<Stack
				direction={{ xs: 'column', lg: 'row' }}
				spacing={1.5}
				alignItems={{ lg: 'center' }}
				justifyContent="space-between"
			>
				<TextField
					size="small"
					placeholder="Buscar toro por caravana, raza o lote actual…"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					sx={{ minWidth: { sm: 220 }, flex: { sm: 1 } }}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon
									size={16}
									color="action"
								>
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						)
					}}
				/>
				<Button
					size="small"
					variant="outlined"
					onClick={toggleAllApt}
					disabled={aptIds.length === 0}
					sx={{ textTransform: 'none', fontSize: 'support', fontWeight: 600, height: 34 }}
				>
					{allApt ? 'Desmarcar aptos' : `Marcar aptos (${aptIds.length})`}
				</Button>
			</Stack>

			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				justifyContent="space-between"
				flexWrap="wrap"
				useFlexGap
				sx={{
					px: 1.5,
					py: 0.5,
					minHeight: 42,
					borderRadius: '6px',
					bgcolor: 'action.hover',
					border: '1px solid',
					borderColor: 'divider'
				}}
			>
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Chip
						size="small"
						color="primary"
						label={`${selected.length} toro(s)`}
						sx={{ fontWeight: 600, fontSize: 'support' }}
					/>
					<Chip
						size="small"
						variant="outlined"
						color={bullRatioChipColor(level)}
						label={`Ratio ${ratio}% sobre ${femaleCount} vientre(s)`}
						sx={{ fontWeight: 600, fontSize: 'support' }}
					/>
				</Stack>
				{selected.length > 1 && (
					<FormControlLabel
						control={
							<Switch
								size="small"
								checked={details.rotationBatches.includes(active.batchId)}
								onChange={(e) => details.toggleRotation(active.batchId, e.target.checked)}
							/>
						}
						label={
							<Typography
								variant="caption"
								sx={{ fontWeight: 600 }}
							>
								Rotación de toros
							</Typography>
						}
						sx={{ mr: 0 }}
					/>
				)}
			</Stack>

			{warning && (
				<Alert
					severity="warning"
					sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}
				>
					{warning}
				</Alert>
			)}

			<UnfitSiresNote count={unfitCount} />

			<LotBullsGrid
				males={shown}
				healthById={healthById}
				busyBulls={busyBulls}
				planning={planning}
				selectedIds={selected}
				allApt={allApt}
				someApt={someApt}
				onToggle={toggleBull}
				onToggleAllApt={toggleAllApt}
			/>
			{healthGate.dialog}
		</Stack>
	);
};

export default LotBullsPanel;
