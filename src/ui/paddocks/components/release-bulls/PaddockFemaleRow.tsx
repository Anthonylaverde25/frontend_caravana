import { TableCell, TableRow } from '@mui/material';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface PaddockFemaleRowProps {
	index: number;
	female: Caravan;
	/** Her batch is marked: an empty female goes to the order. */
	served: boolean;
}

/** One female of the paddock, read only: a natural service takes every empty female of the batch. */
export function PaddockFemaleRow({ index, female, served }: PaddockFemaleRowProps) {
	const { indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();
	const pregnant = !!female.active_gestation;
	const unfit = !pregnant && !female.is_breeding_eligible;
	const enters = served && !pregnant;
	const state = pregnant ? 'Preñada' : unfit ? 'Vacía · no apta' : 'Vacía';

	return (
		<TableRow sx={{ bgcolor: enters ? selectedBg : index % 2 === 1 ? zebraBg : undefined }}>
			<TableCell sx={indexSx}>{index + 1}</TableCell>
			<SheetGridTagCell
				tag={female.identification}
				caption={female.category_name ?? undefined}
			/>
			<TableCell sx={{ ...textCellSx, color: enters ? 'text.primary' : 'text.secondary' }}>{state}</TableCell>
			<SheetGridStatusCell
				info={pregnant ? 'Ya está preñada: sigue en el potrero, pero no entra a la orden.' : undefined}
				warning={
					unfit
						? 'Marcada no apta para el servicio: en «Revisión del lugar» decidís apartarla o dejarla con los toros.'
						: undefined
				}
			/>
		</TableRow>
	);
}

export default PaddockFemaleRow;
