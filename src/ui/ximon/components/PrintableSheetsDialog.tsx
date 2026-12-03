import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import WorkTemplateGalleryView from '@/ui/work-templates/views/WorkTemplateGalleryView';

interface PrintableSheetsDialogProps {
	open: boolean;
	onClose: () => void;
}

/** "Planillas para imprimir": the A4 sheet catalog over the XIMON workspace (it used to be its own page). */
export function PrintableSheetsDialog({ open, onClose }: PrintableSheetsDialogProps) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="lg"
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
				<Box>
					<Typography
						variant="h6"
						sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
					>
						Planillas para imprimir
					</Typography>
					<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
						Hojas A4 para completar en la manga. Al volver, cargá la foto y XIMON la lee.
					</Typography>
				</Box>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<DialogContent sx={{ p: 0, bgcolor: 'background.default' }}>
				<WorkTemplateGalleryView embedded />
			</DialogContent>
		</Dialog>
	);
}

export default PrintableSheetsDialog;
