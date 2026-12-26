import { Box, TableCell, TableRow, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

/** The page was left without animals: the ones it had were just assigned. */
export function EmptyPageRow() {
	return (
		<TableRow>
			<TableCell
				colSpan={11}
				sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}
			>
				<Box sx={{ mb: 1, display: 'flex', justifyContent: 'center' }}>
					<FuseSvgIcon
						size={36}
						color="disabled"
					>
						heroicons-outline:magnifying-glass
					</FuseSvgIcon>
				</Box>
				<Typography
					variant="subtitle2"
					sx={{ fontWeight: 600 }}
				>
					No se encontraron animales con los filtros seleccionados
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
				>
					Intente cambiar el término de búsqueda o seleccione otro filtro.
				</Typography>
			</TableCell>
		</TableRow>
	);
}

export default EmptyPageRow;
