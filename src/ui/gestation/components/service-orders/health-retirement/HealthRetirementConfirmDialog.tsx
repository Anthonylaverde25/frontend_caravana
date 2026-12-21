import { Box, Button, Dialog, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BullRetiredForHealth } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { formatRetiredOn, retirementReason } from './healthRetirementText';

interface HealthRetirementConfirmDialogProps {
	bull: BullRetiredForHealth | null;
	onCancel: () => void;
	onConfirm: () => void;
}

/** Asked when a bull that left a service for health is picked again: no answer is marked. */
export default function HealthRetirementConfirmDialog({ bull, onCancel, onConfirm }: HealthRetirementConfirmDialogProps) {
	return (
		<Dialog
			open={bull !== null}
			onClose={onCancel}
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
					{bull ? `${bull.identification} salió por salud` : ''}
				</Typography>
				<IconButton
					onClick={onCancel}
					size="small"
				>
					<FuseSvgIcon
						size={20}
						sx={{ color: 'primary.main' }}
					>
						heroicons-outline:x-mark
					</FuseSvgIcon>
				</IconButton>
			</Box>
			<Box sx={{ p: 3 }}>
				{bull && (
					<Typography sx={{ fontSize: '0.9rem' }}>
						{`${bull.identification} salió de ${bull.order_code} el ${formatRetiredOn(bull.retired_on)} por ${retirementReason(bull)}. ¿Ya está en condiciones de servir?`}
					</Typography>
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
					onClick={onCancel}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					No, lo dejo afuera
				</Button>
				<Button
					variant="contained"
					onClick={onConfirm}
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
					Sí, puede servir
				</Button>
			</Box>
		</Dialog>
	);
}
