import { Checkbox, TableCell, TableRow } from '@mui/material';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { resolveSireAdmission } from '@/core/caravans/domain/rules/resolveSireAdmission';
import type { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import SireAdmissionChip from '@/ui/batches/components/dialogs/start-service/SireAdmissionChip';
import BusyBullChip from '@/ui/gestation/components/service-orders/BusyBullChip';
import HealthRetirementChip from '@/ui/gestation/components/service-orders/health-retirement/HealthRetirementChip';
import type { BullRetiredForHealth } from '@/features/gestation/hooks/useServiceOrderIssuance';

interface ReleaseBullsSireRowProps {
	index: number;
	male: Caravan;
	checked: boolean;
	/** The order he is out on, if any: he is shown with it and cannot be picked. */
	busy?: React.ComponentProps<typeof BusyBullChip>['busy'];
	health?: NonNullable<ReturnType<typeof usePreServiceBulls>['data']>[number];
	/** Left his last service for health: picking him asks first. */
	retired?: BullRetiredForHealth;
	onToggle: () => void;
}

/** One bull of «Soltar toros»: the whole row picks him. */
export default function ReleaseBullsSireRow({
	index,
	male,
	checked,
	busy: marked,
	health,
	retired,
	onToggle
}: ReleaseBullsSireRowProps) {
	const { indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();
	// Left alone by an ended service: pickable, the chip tells what taking him does. One picked
	// before the day changed can still be taken out.
	const busy = marked?.left_alone || checked ? undefined : marked;
	const figureSx = { ...textCellSx, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;
	const caption = [male.breed, male.teeth ? `${male.teeth}D` : null].filter(Boolean).join(' · ') || undefined;

	return (
		<TableRow
			hover={!busy}
			onClick={busy ? undefined : onToggle}
			sx={{
				cursor: busy ? 'not-allowed' : 'pointer',
				opacity: busy ? 0.6 : 1,
				bgcolor: checked ? selectedBg : index % 2 === 1 ? zebraBg : undefined
			}}
		>
			<TableCell sx={indexSx}>
				<Checkbox
					size="small"
					checked={checked}
					disabled={!!busy}
					sx={{ p: 0.25 }}
				/>
			</TableCell>
			<SheetGridTagCell
				tag={male.identification ?? male.label}
				caption={caption}
			/>
			<TableCell sx={textCellSx}>{male.batch_name ?? 'Torada General'}</TableCell>
			<TableCell
				align="right"
				sx={figureSx}
			>
				{male.current_weight ? `${male.current_weight} kg` : '—'}
			</TableCell>
			<TableCell
				align="center"
				sx={figureSx}
			>
				{health?.scrotal_circumference_cm ? `${health.scrotal_circumference_cm} cm` : '—'}
			</TableCell>
			<TableCell
				align="center"
				sx={{ ...textCellSx, px: 1 }}
			>
				{marked ? (
					<BusyBullChip busy={marked} />
				) : retired && !checked ? (
					<HealthRetirementChip bull={retired} />
				) : (
					<SireAdmissionChip admission={resolveSireAdmission(male, health)} />
				)}
			</TableCell>
		</TableRow>
	);
}
