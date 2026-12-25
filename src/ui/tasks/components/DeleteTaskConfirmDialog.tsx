import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CompanyTask } from '@/features/tasks/types';

interface DeleteTaskConfirmDialogProps {
	task: CompanyTask | null;
	pending: boolean;
	onClose: () => void;
	onConfirm: () => void;
}

/** Confirmation dialog for permanently deleting a company task (canonical modal tokens). */
export function DeleteTaskConfirmDialog({
	task,
	pending,
	onClose,
	onConfirm
}: DeleteTaskConfirmDialogProps) {
	return (
		<Dialog
			open={Boolean(task)}
			onClose={pending ? undefined : onClose}
			maxWidth="xs"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: '8px',
					boxShadow: 1,
					bgcolor: 'background.paper'
				}
			}}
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
					sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
				>
					Eliminar tarea
				</Typography>
				<IconButton
					size="small"
					onClick={onClose}
					disabled={pending}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ p: 3 }}>
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ mb: 1.5 }}
				>
					Esta acción elimina la tarea de forma permanente y no se puede deshacer.
				</Typography>
				{task && (
					<Box
						sx={{
							p: 1.5,
							borderRadius: '6px',
							bgcolor: 'action.hover',
							border: 1,
							borderColor: 'divider'
						}}
					>
						<Typography
							variant="body2"
							sx={{ fontWeight: 500, color: 'text.primary', whiteSpace: 'pre-line' }}
						>
							{task.description}
						</Typography>
					</Box>
				)}
			</Box>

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
					onClick={onClose}
					disabled={pending}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					color="error"
					onClick={onConfirm}
					disabled={pending}
					sx={{
						px: 3.5,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none'
					}}
				>
					{pending ? 'Eliminando…' : 'Eliminar'}
				</Button>
			</Box>
		</Dialog>
	);
}

export default DeleteTaskConfirmDialog;
