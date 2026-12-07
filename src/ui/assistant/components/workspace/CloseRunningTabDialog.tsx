import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface CloseRunningTabDialogProps {
	title: string | null;
	/** Only a saved conversation can keep answering with its tab closed (it is reopened from the history). */
	canKeepRunning: boolean;
	onKeepRunning: () => void;
	onCancelQuery: () => void;
	onClose: () => void;
}

/** Asked when a tab is closed while XIMON is still answering in it. */
export function CloseRunningTabDialog({
	title,
	canKeepRunning,
	onKeepRunning,
	onCancelQuery,
	onClose
}: CloseRunningTabDialogProps) {
	return (
		<Dialog
			open={title !== null}
			onClose={onClose}
			maxWidth="xs"
			fullWidth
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
					La consulta sigue en curso
				</Typography>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<DialogContent sx={{ px: 3, py: 2.5 }}>
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{canKeepRunning
						? `XIMON todavía está respondiendo en «${title}». Podés cerrar la pestaña y dejar que termine: la respuesta queda en el historial.`
						: `XIMON todavía está respondiendo en «${title}». Si cerrás la pestaña ahora, la consulta se cancela.`}
				</Typography>
			</DialogContent>
			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: 1
				}}
			>
				<Button
					variant="text"
					onClick={onCancelQuery}
					sx={{ fontWeight: 600, color: 'error.main', textTransform: 'none' }}
				>
					Cancelar consulta y cerrar
				</Button>
				<Button
					variant="contained"
					onClick={canKeepRunning ? onKeepRunning : onClose}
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
					{canKeepRunning ? 'Seguir en segundo plano' : 'Esperar respuesta'}
				</Button>
			</Box>
		</Dialog>
	);
}

export default CloseRunningTabDialog;
