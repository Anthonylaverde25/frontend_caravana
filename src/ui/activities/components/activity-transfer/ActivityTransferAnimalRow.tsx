import { Checkbox, TableCell, TableRow } from '@mui/material';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { CASTRATION_STATUS_LABELS } from '@/core/caravans/domain/entities/Castration';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import { SEX_LABEL, type TransferAnimalRow } from './activityTransfer';
import { currentKey } from './targetCategory';
import TargetCategoryCell from './TargetCategoryCell';
import DestinationBatchCell from './DestinationBatchCell';
import type { AssignedBatch } from './activityTransfer';
import type { DestinationOptions } from './useTransferAssignments';
import ChuteFieldCells from './chute/ChuteFieldCells';
import type { ChuteDraft } from './chute/chuteFields';

/** Registering: what was measured at the chute for this animal, and what is said about the row. */
export interface ChuteRowProps {
	draft: ChuteDraft | undefined;
	onChange: (patch: Partial<ChuteDraft>) => void;
	error?: string;
	warning?: string;
}

interface ActivityTransferAnimalRowProps {
	row: TransferAnimalRow;
	index: number;
	chosen: boolean;
	onToggle: () => void;
	targetOptions: CategoryOption[];
	targetKey: string | undefined;
	onTargetChange: (key: string) => void;
	destinationOptions: DestinationOptions[];
	destination: AssignedBatch | null;
	onDestinationChange: (batch: AssignedBatch | null) => void;
	onDestinationCreate: () => void;
	/** The category is decided at the chute: the cell does not apply here. */
	atChute: boolean;
	/** Registering: the chute cells replace the read-only weight and dentition. */
	chute?: ChuteRowProps;
}

const UNTAGGED_NOTICE = 'Sin caravana y sin su madre en este lote: se caravanea antes de transferirla.';
const WITH_MOTHER_NOTICE = 'Sin caravana: va con su madre, al mismo lote.';

/** One animal of the source batch: tick, identity, its line (whole or castrated) and its target category. */
export default function ActivityTransferAnimalRow({
	row,
	index,
	chosen,
	onToggle,
	targetOptions,
	targetKey,
	onTargetChange,
	destinationOptions,
	destination,
	onDestinationChange,
	onDestinationCreate,
	atChute,
	chute
}: ActivityTransferAnimalRowProps) {
	const { indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();
	const muted = { ...textCellSx, color: 'text.secondary' } as const;
	const disabledCell = { ...textCellSx, color: 'text.disabled', bgcolor: 'action.hover' } as const;

	return (
		<TableRow
			hover
			onClick={row.tagged ? onToggle : undefined}
			sx={{
				cursor: row.tagged ? 'pointer' : 'default',
				bgcolor: chosen ? selectedBg : index % 2 === 1 ? zebraBg : undefined
			}}
		>
			<TableCell sx={indexSx}>
				<Checkbox
					size="small"
					checked={chosen}
					disabled={!row.tagged}
					onClick={(e) => e.stopPropagation()}
					onChange={onToggle}
				/>
			</TableCell>
			<SheetGridTagCell
				tag={row.tag}
				caption={row.breed ?? undefined}
			/>
			<TableCell sx={textCellSx}>{row.sex ? SEX_LABEL[row.sex] : '—'}</TableCell>
			{/* Whole or castrated only means something for a male. */}
			<TableCell sx={row.castration ? (row.castration === 'NOT_RECORDED' ? muted : textCellSx) : disabledCell}>
				{row.castration ? CASTRATION_STATUS_LABELS[row.castration] : 'No aplica'}
			</TableCell>
			<TableCell sx={row.category ? textCellSx : muted}>{row.category ?? '—'}</TableCell>
			{atChute ? (
				<TableCell sx={disabledCell}>En la manga</TableCell>
			) : (
				<TargetCategoryCell
					options={targetOptions}
					value={targetKey}
					currentKey={currentKey(row)}
					disabled={!row.tagged || !chosen}
					onChange={onTargetChange}
				/>
			)}
			<DestinationBatchCell
				options={destinationOptions}
				value={chosen ? destination : null}
				disabled={!row.tagged || !chosen}
				onChange={onDestinationChange}
				onCreate={onDestinationCreate}
			/>
			{chute ? (
				<ChuteFieldCells
					row={row}
					draft={chute.draft}
					disabled={!row.tagged || !chosen}
					onChange={chute.onChange}
				/>
			) : (
				<>
					<TableCell sx={textCellSx}>{row.teeth}</TableCell>
					<TableCell sx={row.weight != null ? textCellSx : muted}>
						{row.weight != null ? row.weight.toLocaleString('es-AR') : '—'}
					</TableCell>
				</>
			)}
			<TableCell sx={row.state ? textCellSx : muted}>{row.state ?? '—'}</TableCell>
			<SheetGridStatusCell
				error={chosen ? chute?.error : undefined}
				warning={chosen ? chute?.warning : undefined}
				info={row.tagged ? undefined : row.motherId !== null ? WITH_MOTHER_NOTICE : UNTAGGED_NOTICE}
			/>
		</TableRow>
	);
}
