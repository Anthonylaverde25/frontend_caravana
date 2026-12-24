import type { ReactNode } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface BreedingStepDialogFrameProps {
	title: string;
	onClose: () => void;
	/** Absent when there is nothing to confirm. */
	confirm?: {
		label: string;
		pendingLabel: string;
		pending: boolean;
		danger?: boolean;
		onClick: () => void;
	};
	children: ReactNode;
}

/** The window of «Pasar a Cría» and of its undo. */
export default function BreedingStepDialogFrame({ title, onClose, confirm, children }: BreedingStepDialogFrameProps) {
	return (
		<Dialog
			open
			onClose={onClose}
			fullWidth
			maxWidth="sm"
			PaperProps={{
				sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' }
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
					sx={{ fontSize: 'section', fontWeight: 600 }}
				>
					{title}
				</Typography>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar"
					size="small"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<DialogContent sx={{ p: 3 }}>{children}</DialogContent>
			<DialogActions
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					justifyContent: 'space-between'
				}}
			>
				<Button
					onClick={onClose}
					variant="text"
					sx={{ fontWeight: 600, textTransform: 'none' }}
				>
					{confirm ? 'Cancelar' : 'Cerrar'}
				</Button>
				{confirm && (
					<Button
						onClick={confirm.onClick}
						disabled={confirm.pending}
						variant="contained"
						color={confirm.danger ? 'error' : 'primary'}
						sx={{
							px: 3.5,
							fontWeight: 600,
							borderRadius: '6px',
							textTransform: 'none',
							boxShadow: 'none'
						}}
					>
						{confirm.pending ? confirm.pendingLabel : confirm.label}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
}
