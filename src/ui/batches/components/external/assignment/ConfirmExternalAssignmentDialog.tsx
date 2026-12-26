import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';

interface ConfirmExternalAssignmentDialogProps {
	open: boolean;
	target: Batch | null;
	/** "3 caravanas". */
	animals: string;
	error: string | null;
	busy: boolean;
	onCancel: () => void;
	onConfirm: () => void;
}

export function ConfirmExternalAssignmentDialog({
	open,
	target,
	animals,
	error,
	busy,
	onCancel,
	onConfirm
}: ConfirmExternalAssignmentDialogProps) {
	const about =
		target && [target.activity_name, target.batch_type_name, target.farm_name].filter(Boolean).join(' · ');

	return (
		<Dialog
			open={open}
			onClose={onCancel}
		>
			<DialogTitle sx={{ fontWeight: 600 }}>Confirmar Asignación a Lote Propio</DialogTitle>
			<DialogContent dividers>
				<Typography
					variant="body2"
					sx={{ mb: 2 }}
				>
					¿Confirma la transferencia de <strong>{animals}</strong> al lote propio{' '}
					<strong>{target?.name}</strong>
					{target ? ` (${about})` : ''}?
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
					display="block"
				>
					&bull; Las caravanas saldrán del lote externo y pasarán a ser operativas en el lote propio.
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
					display="block"
				>
					&bull; Se registrará el movimiento de compra y se conservará el RENSPA/lote de procedencia en los
					metadatos.
				</Typography>
				{error && (
					<Alert
						severity="error"
						sx={{ mt: 2 }}
					>
						{error}
					</Alert>
				)}
			</DialogContent>
			<DialogActions>
				<Button
					onClick={onCancel}
					color="inherit"
				>
					Cancelar
				</Button>
				<Button
					onClick={onConfirm}
					variant="contained"
					color="primary"
					disabled={busy}
				>
					Confirmar
				</Button>
			</DialogActions>
		</Dialog>
	);
}

export default ConfirmExternalAssignmentDialog;
