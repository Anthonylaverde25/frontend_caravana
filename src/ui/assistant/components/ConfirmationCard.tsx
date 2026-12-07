import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ConfirmationBlock } from '@/core/assistant/domain/AssistantTypes';
import SafeMarkdown from './blocks/SafeMarkdown';

interface ConfirmationCardProps {
	block: ConfirmationBlock;
	/** Only the newest answer, while nothing is pending, can still be confirmed. */
	active: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

const OUTCOMES = {
	confirmed: { icon: 'heroicons-outline:check-circle', label: 'Confirmado', color: 'success.main' },
	failed: { icon: 'heroicons-outline:exclamation-circle', label: 'No se pudo registrar', color: 'error.main' },
	dismissed: { icon: 'heroicons-outline:x-circle', label: 'No se registró', color: 'text.secondary' },
	expired: { icon: 'heroicons-outline:clock', label: 'Sin confirmar', color: 'text.disabled' }
} as const;

/**
 * What XIMON is about to record, waiting for the user's yes. The system records it only on Confirmar
 * (or a plain yes typed right after); the model cannot record it on its own.
 */
export function ConfirmationCard({ block, active, onConfirm, onCancel }: ConfirmationCardProps) {
	const outcome = block.status ?? (active ? null : 'expired');

	return (
		<Box
			sx={{
				width: '100%',
				p: 1.5,
				px: 2,
				borderRadius: '8px',
				border: 1,
				borderColor: active ? 'primary.main' : 'divider',
				bgcolor: 'background.paper',
				display: 'flex',
				flexDirection: 'column',
				gap: 1
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
				<FuseSvgIcon size={16}>heroicons-outline:shield-check</FuseSvgIcon>
				<Typography
					sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4 }}
				>
					Para registrar
				</Typography>
			</Box>

			<SafeMarkdown markdown={block.summary} />

			{outcome === null ? (
				<Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
					<Button
						variant="text"
						size="small"
						onClick={onCancel}
						sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
					>
						Cancelar
					</Button>
					<Button
						variant="contained"
						size="small"
						onClick={onConfirm}
						sx={{
							bgcolor: 'primary.main',
							color: 'primary.contrastText',
							px: 2.5,
							fontWeight: 700,
							borderRadius: '6px',
							textTransform: 'none',
							boxShadow: 'none',
							'&:hover': { bgcolor: 'primary.dark' }
						}}
					>
						Confirmar
					</Button>
				</Box>
			) : (
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: OUTCOMES[outcome].color }}>
					<FuseSvgIcon size={16}>{OUTCOMES[outcome].icon}</FuseSvgIcon>
					<Typography sx={{ fontSize: '0.78rem', fontWeight: 600 }}>{OUTCOMES[outcome].label}</Typography>
				</Box>
			)}
		</Box>
	);
}

export default ConfirmationCard;
