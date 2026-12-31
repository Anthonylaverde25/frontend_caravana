import { useState } from 'react';
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	IconButton,
	Stack,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { TactoCorrection } from '@/core/service-orders/domain/rules/tactoCorrections';
import { VERDICT_SHORT_LABELS, formatDay } from '../../utils/reproductiveVerdict';

const MAX_LENGTH = 255;

interface CorrectionReasonDialogProps {
	corrections: TactoCorrection[];
	roundDate: string;
	onCancel: () => void;
	onConfirm: (reason: string) => void;
}

/** Why the verdicts already given in this tacto are changed: one reason for all of them. */
export default function CorrectionReasonDialog({
	corrections,
	roundDate,
	onCancel,
	onConfirm
}: CorrectionReasonDialogProps) {
	const [reason, setReason] = useState('');
	const [isMissing, setIsMissing] = useState(false);

	const confirm = () => {
		if (reason.trim() === '') setIsMissing(true);
		else onConfirm(reason.trim());
	};

	return (
		<Dialog
			open
			onClose={onCancel}
			maxWidth="sm"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<DialogTitle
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
					component="span"
					variant="h6"
					sx={{ fontSize: 'section', fontWeight: 600 }}
				>
					Corregir el tacto del {formatDay(roundDate)}
				</Typography>
				<IconButton
					onClick={onCancel}
					aria-label="Cerrar"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>
			<DialogContent sx={{ p: 3 }}>
				<Box sx={{ pt: 2.5 }}>
					<Stack
						spacing={0.5}
						sx={{ mb: 2, maxHeight: 200, overflow: 'auto' }}
					>
						{corrections.map(({ femaleId, identification, from, to }) => (
							<Typography
								key={femaleId}
								variant="body2"
							>
								<strong>{identification}</strong>: de {VERDICT_SHORT_LABELS[from].toLowerCase()} a{' '}
								{VERDICT_SHORT_LABELS[to].toLowerCase()}
							</Typography>
						))}
					</Stack>
					<TextField
						label="Motivo de la corrección"
						fullWidth
						variant="filled"
						autoFocus
						value={reason}
						error={isMissing}
						helperText={
							isMissing ? 'Escribí por qué se corrige.' : 'Queda en el historial de la orden, con tu usuario.'
						}
						onChange={(event) => {
							setReason(event.target.value);
							setIsMissing(false);
						}}
						inputProps={{ maxLength: MAX_LENGTH }}
						InputProps={{ sx: { bgcolor: 'action.hover' } }}
					/>
				</Box>
			</DialogContent>
			<DialogActions
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between'
				}}
			>
				<Button
					variant="text"
					onClick={onCancel}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={confirm}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Corregir
				</Button>
			</DialogActions>
		</Dialog>
	);
}
