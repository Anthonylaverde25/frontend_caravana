import { Checkbox, TableCell, TableRow } from '@mui/material';
import { useExternalGridStyles } from './externalGridStyles';

interface ExternalColumnsHeadProps {
	checked: boolean;
	indeterminate: boolean;
	onToggle: () => void;
	/** The flat listing says of which batch each animal is; under its batch it is already said. */
	withBatch?: boolean;
}

export function ExternalColumnsHead({ checked, indeterminate, onToggle, withBatch }: ExternalColumnsHeadProps) {
	const { headerCell } = useExternalGridStyles();

	return (
		<TableRow>
			<TableCell sx={{ ...headerCell, width: 44, textAlign: 'center', p: 0.5 }}>
				<Checkbox
					size="small"
					checked={checked}
					indeterminate={indeterminate}
					onChange={onToggle}
					sx={{ p: 0.5 }}
				/>
			</TableCell>
			<TableCell sx={{ ...headerCell, width: 44, textAlign: 'center' }}>#</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 180 }}>Caravana</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 120 }}>Categoría</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 110 }}>Sexo</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 140 }}>Raza</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 100 }}>Dentición</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 130 }}>Peso Entrada</TableCell>
			{withBatch && <TableCell sx={{ ...headerCell, minWidth: 190 }}>Lote / Proveedor</TableCell>}
			<TableCell sx={{ ...headerCell, minWidth: 160 }}>RENSPA</TableCell>
			<TableCell sx={{ ...headerCell, minWidth: 150, borderRight: 0 }}>Estado</TableCell>
		</TableRow>
	);
}

export default ExternalColumnsHead;
