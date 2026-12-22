import { Box, Checkbox, Chip, TableCell, TableRow, Typography } from '@mui/material';
import CaravanTagLink from 'src/components/caravan/CaravanTagLink';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import { formatDate, formatKg, gestationLabel, sexLabel } from '../../utils/herdFormat';
import BreedingEligibilityChip from './breeding-eligibility/BreedingEligibilityChip';
import NotApplicable from './NotApplicable';
import HerdCaravanRowActions from './HerdCaravanRowActions';
import BullInServiceChip from './BullInServiceChip';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';

const compactChipSx = { height: 20, fontSize: '0.65rem', fontWeight: 700 };

interface HerdCaravanTableRowProps {
	caravan: CaravanSummary;
	rowBg: string;
	cellSx: Record<string, unknown>;
	showBatch: boolean;
	selectable: boolean;
	selected: boolean;
	onToggleSelect?: (caravan: CaravanSummary) => void;
	onView: (caravan: CaravanSummary) => void;
	onEdit?: (caravan: CaravanSummary) => void;
	onWeigh?: (caravan: CaravanSummary) => void;
	onBreeding?: (caravan: CaravanSummary) => void;
	onDeath?: (caravan: CaravanSummary) => void;
	onSell?: (caravan: CaravanSummary) => void;
	onAbort?: (caravan: CaravanSummary) => void;
	/** Why its batch type does not receive it (e.g. a novillo in Novillitos de Recría); absent when it fits. */
	outOfTypeNote?: string;
	/** The order this bull serves in, while he stays in his Torada (P19). */
	inService?: BusyBull;
}

/** One caravan of the herd table: identity, reproductive state, weight and row actions. */
export function HerdCaravanTableRow({
	caravan,
	rowBg,
	cellSx,
	showBatch,
	selectable,
	selected,
	onToggleSelect,
	onView,
	onEdit,
	onWeigh,
	onBreeding,
	onDeath,
	onSell,
	onAbort,
	outOfTypeNote,
	inService
}: HerdCaravanTableRowProps) {
	const gestation = gestationLabel(caravan.gestation_status, caravan.calf_loss);
	const withMilk = caravan.calf_loss?.code === 'calf_lost_lactating';
	// A dead or sold animal is looked at, never operated on.
	const gone = caravan.is_dead || caravan.exit != null;

	return (
		<TableRow
			hover
			selected={selected}
			sx={{ bgcolor: rowBg, transition: 'background-color 0.15s ease' }}
		>
			{selectable && (
				<TableCell
					padding="checkbox"
					sx={cellSx}
				>
					<Checkbox
						size="small"
						checked={selected}
						onChange={() => onToggleSelect?.(caravan)}
					/>
				</TableCell>
			)}
			<TableCell sx={cellSx}>
				<CaravanTagLink
					label={caravan.is_tagged ? `#${caravan.identification}` : caravan.label}
					subtitle="Ver detalle →"
					tooltip="Ver detalle de la caravana"
					onClick={() => onView(caravan)}
				/>
				{(caravan.is_dead ||
					caravan.exit ||
					(caravan.service_order_code_on_stay && !gone) ||
					(!caravan.is_tagged && !gone)) && (
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
						{caravan.is_dead && caravan.death && (
							<Chip
								size="small"
								label={`Muerto · ${formatDate(caravan.death.date)}${caravan.death.cause ? ` · ${caravan.death.cause}` : ''}`}
								variant="outlined"
								sx={{ ...compactChipSx, color: 'text.secondary' }}
							/>
						)}
						{caravan.exit && (
							<Chip
								size="small"
								label={`Vendida · ${formatDate(caravan.exit.date)}${caravan.exit.order_code ? ` · ${caravan.exit.order_code}` : ''}`}
								variant="outlined"
								sx={{ ...compactChipSx, color: 'text.secondary' }}
							/>
						)}
						{caravan.service_order_code_on_stay && !gone && (
							<Chip
								size="small"
								label={`En servicio · ${caravan.service_order_code_on_stay}`}
								color="info"
								variant="outlined"
								sx={compactChipSx}
							/>
						)}
						{!caravan.is_tagged && !gone && (
							<Chip
								size="small"
								label="Sin caravana"
								color="warning"
								variant="outlined"
								sx={compactChipSx}
							/>
						)}
					</Box>
				)}
			</TableCell>
			<TableCell sx={cellSx}>
				<Chip
					size="small"
					label={sexLabel(caravan.sex)}
					color={caravan.sex === 'M' ? 'info' : 'secondary'}
					variant="outlined"
					sx={compactChipSx}
				/>
			</TableCell>
			<TableCell sx={cellSx}>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600, fontSize: '0.78rem' }}
				>
					{caravan.category_name ?? '—'}
				</Typography>
				{caravan.is_primiparous && (
					<Chip
						label="Primípara"
						size="small"
						color="secondary"
						variant="outlined"
						title="Vaca de primer parto: parió una vez y todavía no volvió a parir"
						sx={{ ...compactChipSx, mt: 0.25 }}
					/>
				)}
				{outOfTypeNote && (
					<Chip
						label="Fuera de tipo"
						size="small"
						color="warning"
						variant="outlined"
						title={outOfTypeNote}
						sx={{ ...compactChipSx, mt: 0.25, ml: caravan.is_primiparous ? 0.5 : 0 }}
					/>
				)}
			</TableCell>
			<TableCell sx={cellSx}>
				{gestation ? (
					<>
						<Chip
							label={gestation}
							size="small"
							color={
								caravan.gestation_status === 'PREGNANT' ? 'success' : withMilk ? 'warning' : 'default'
							}
							variant="outlined"
							title={
								withMilk && caravan.calf_loss?.milk_until
									? `Perdió su cría: con leche hasta el ${formatDate(caravan.calf_loss.milk_until)}, posible nodriza`
									: undefined
							}
							sx={compactChipSx}
						/>
						{caravan.gestation_status === 'EMPTY' && caravan.empty_tacto && !caravan.calf_loss && (
							<Typography
								variant="caption"
								sx={{ display: 'block', color: 'text.secondary', whiteSpace: 'nowrap' }}
							>
								{`tacto ${formatDate(caravan.empty_tacto.date)} · ${caravan.empty_tacto.order_code}`}
							</Typography>
						)}
					</>
				) : inService ? (
					<BullInServiceChip bull={inService} />
				) : (
					<NotApplicable />
				)}
			</TableCell>
			<TableCell sx={cellSx}>
				<BreedingEligibilityChip
					status={
						caravan.reproductive_status ??
						(caravan.is_breeding_eligible !== false ? 'ELIGIBLE' : 'EXCLUDED')
					}
					reasonLabel={caravan.breeding_exclusion_reason_label}
				/>
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cellSx, textAlign: 'right', fontWeight: 600 }}
			>
				{formatKg(caravan.current_weight)}
			</TableCell>
			{showBatch && <TableCell sx={cellSx}>{caravan.batch_name ?? 'Sin lote'}</TableCell>}
			<TableCell sx={cellSx}>
				{caravan.batch_assigned_at ? (
					<Typography
						variant="caption"
						sx={{ color: 'text.secondary', fontWeight: 500 }}
					>
						{formatDate(caravan.batch_assigned_at)}
					</Typography>
				) : (
					<NotApplicable />
				)}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...cellSx, borderRight: 0, textAlign: 'right', whiteSpace: 'nowrap' }}
			>
				<HerdCaravanRowActions
					caravan={caravan}
					onView={onView}
					onEdit={onEdit}
					onWeigh={onWeigh}
					onBreeding={onBreeding}
					onDeath={onDeath}
					onSell={onSell}
					onAbort={onAbort}
				/>
			</TableCell>
		</TableRow>
	);
}

export default HerdCaravanTableRow;
