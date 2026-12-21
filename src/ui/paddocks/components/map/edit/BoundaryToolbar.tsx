import { Box, Button, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { footerSx, primaryButtonSx, secondaryButtonSx } from './editButtonSx';

interface BoundaryToolbarProps {
	/** The paddock already has a saved outline that can be removed. */
	hasSaved: boolean;
	canUndo: boolean;
	pending: boolean;
	onUndo: () => void;
	onRedraw: () => void;
	onRemove: () => void;
	onCancel: () => void;
	onSave: () => void;
}

/** Step 3: how to adjust the closed outline, and its actions. Save validates on click; it is never disabled for missing data. */
export default function BoundaryToolbar({
	hasSaved,
	canUndo,
	pending,
	onUndo,
	onRedraw,
	onRemove,
	onCancel,
	onSave
}: BoundaryToolbarProps) {
	return (
		<Box>
			<Typography
				variant="caption"
				color="text.secondary"
				component="ul"
				sx={{ m: 0, mb: 1, pl: 2 }}
			>
				<li>Arrastrá un punto para moverlo.</li>
				<li>El punto chico del medio de un lado agrega una esquina.</li>
				<li>Clic derecho sobre un punto lo borra.</li>
			</Typography>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}>
				<Button
					size="small"
					onClick={onUndo}
					disabled={!canUndo}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-uturn-left</FuseSvgIcon>}
					sx={secondaryButtonSx}
				>
					Deshacer
				</Button>
				<Button
					size="small"
					onClick={onRedraw}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil</FuseSvgIcon>}
					sx={secondaryButtonSx}
				>
					Dibujar de nuevo
				</Button>
				{hasSaved && (
					<Button
						size="small"
						onClick={onRemove}
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:trash</FuseSvgIcon>}
						sx={{ ...secondaryButtonSx, color: 'error.main' }}
					>
						Borrar contorno
					</Button>
				)}
			</Box>
			<Box sx={footerSx}>
				<Button
					variant="text"
					onClick={onCancel}
					disabled={pending}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={onSave}
					disabled={pending}
					sx={primaryButtonSx}
				>
					{pending ? 'Guardando…' : 'Guardar'}
				</Button>
			</Box>
		</Box>
	);
}
