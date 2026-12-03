import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface LeaveSheetDialogProps {
	open: boolean;
	onStay: () => void;
	onLeave: () => void;
}

/** Leaving the sheet flow with a reading not yet confirmed discards it: ask first. */
export function LeaveSheetDialog({ open, onStay, onLeave }: LeaveSheetDialogProps) {
	return (
		<Dialog
			open={open}
			onClose={onStay}
			fullWidth
			maxWidth="xs"
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography
					variant="h6"
					sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
				>
					¿Salir de la planilla?
				</Typography>
				<IconButton
					onClick={onStay}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Typography sx={{ p: 3, fontSize: '0.875rem', color: 'text.secondary' }}>
				Lo que XIMON leyó todavía no se guardó. Si salís, la lectura se descarta y tenés que volver a cargar el
				documento.
			</Typography>
			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Button
					variant="text"
					onClick={onLeave}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Salir sin guardar
				</Button>
				<Button
					variant="contained"
					onClick={onStay}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 700,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Seguir revisando
				</Button>
			</Box>
		</Dialog>
	);
}

export default LeaveSheetDialog;
