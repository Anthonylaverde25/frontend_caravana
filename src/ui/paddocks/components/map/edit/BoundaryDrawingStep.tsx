import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { DrawingDraft, MIN_POINTS } from './useBoundaryDrawing';
import { footerSx, primaryButtonSx, secondaryButtonSx } from './editButtonSx';
import { hectares } from './hectares';

interface BoundaryDrawingStepProps {
	draft: DrawingDraft;
	/** Set when "Terminar contorno" was pressed with too few corners. */
	error: string | null;
	onUndoPoint: () => void;
	onFinish: () => void;
	onCancel: () => void;
}

/** Step 2: the corners placed so far, live hectares, undo the last corner and close the outline. */
export default function BoundaryDrawingStep({
	draft,
	error,
	onUndoPoint,
	onFinish,
	onCancel
}: BoundaryDrawingStepProps) {
	const missing = Math.max(MIN_POINTS - draft.points, 0);

	return (
		<Stack spacing={1.5}>
			<Typography variant="body2">
				Hacé clic sobre la foto en cada esquina del potrero, siguiendo el alambrado.
			</Typography>
			<Box
				sx={{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'baseline',
					p: 1.25,
					borderRadius: '6px',
					bgcolor: 'action.hover'
				}}
			>
				<Typography variant="body2">
					<b>{draft.points}</b> {draft.points === 1 ? 'esquina' : 'esquinas'}
				</Typography>
				<Typography sx={{ fontWeight: 600 }}>{draft.ha === null ? '— ha' : hectares(draft.ha)}</Typography>
			</Box>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{missing > 0
					? `Faltan ${missing} ${missing === 1 ? 'esquina' : 'esquinas'} para poder cerrarlo.`
					: 'Para cerrarlo, tocá uno de los dos puntos grandes o «Terminar contorno».'}
			</Typography>
			{error && (
				<Alert
					severity="warning"
					sx={{ fontSize: 'support', py: 0.25 }}
				>
					{error}
				</Alert>
			)}
			<Box>
				<Button
					size="small"
					onClick={onUndoPoint}
					disabled={draft.points === 0}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-uturn-left</FuseSvgIcon>}
					sx={secondaryButtonSx}
				>
					Deshacer punto
				</Button>
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ display: 'block', mt: 0.5 }}
				>
					Teclas: Enter termina · ⌘Z / Ctrl+Z deshace · Esc borra los puntos.
				</Typography>
			</Box>
			<Box sx={footerSx}>
				<Button
					variant="text"
					onClick={onCancel}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={onFinish}
					sx={primaryButtonSx}
				>
					Terminar contorno
				</Button>
			</Box>
		</Stack>
	);
}
