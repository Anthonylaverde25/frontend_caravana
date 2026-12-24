import {
	Alert,
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	Stack,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import { DehorningFields } from './DehorningFields';
import { DehorningAnimalsTable } from './DehorningAnimalsTable';
import { useDehorningDialogState } from './useDehorningDialogState';

interface DehorningDialogProps {
	open: boolean;
	onClose: () => void;
	batch?: { id: number; name: string } | null;
	selectedCaravans?: CaravanSummary[];
	onDone?: () => void;
}

/** Troop dehorning dialog for batch candidates or manually selected animals. */
export default function DehorningDialog({
	open,
	onClose,
	batch = null,
	selectedCaravans,
	onDone
}: DehorningDialogProps) {
	const state = useDehorningDialogState({ open, batch, selectedCaravans, onDone, onClose });

	return (
		<Dialog
			open={open}
			onClose={state.isSubmitting ? undefined : onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					px: 3,
					pt: 2.5,
					pb: 1.5
				}}
			>
				<Box>
					<Typography sx={{ fontSize: 'section', fontWeight: 600 }}>Registrar descorne</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{state.subtitle} · Aplica a machos de cualquier categoría sin alterar su etapa
					</Typography>
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					disabled={state.isSubmitting}
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent dividers>
				{state.showLoading ? (
					<Box sx={{ py: 5, display: 'flex', justifyContent: 'center' }}>
						<CircularProgress size={28} />
					</Box>
				) : (
					<Stack spacing={2.5}>
						{state.generalErrors.length > 0 && (
							<Alert severity="error">{state.generalErrors.join(' ')}</Alert>
						)}
						<DehorningFields
							dehornedOn={state.dehornedOn}
							method={state.method}
							notes={state.notes}
							onDehornedOnChange={state.setDehornedOn}
							onMethodChange={state.setMethod}
							onNotesChange={state.setNotes}
						/>
						{state.rows.length === 0 ? (
							<Alert severity="info">No hay machos pendientes de descorne en este lote.</Alert>
						) : (
							<DehorningAnimalsTable
								rows={state.rows}
								selectedIds={state.selectedIds}
								rowErrors={state.rowErrors}
								onToggle={state.handleToggle}
								onToggleAll={state.handleToggleAll}
							/>
						)}
					</Stack>
				)}
			</DialogContent>

			<DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
				<Typography
					variant="caption"
					color="text.secondary"
				>
					{state.selectedRows.length === 1
						? '1 macho seleccionado'
						: `${state.selectedRows.length} machos seleccionados`}
				</Typography>
				<Stack
					direction="row"
					spacing={1}
				>
					<Button
						onClick={onClose}
						disabled={state.isSubmitting}
					>
						Cancelar
					</Button>
					<Button
						variant="contained"
						onClick={state.handleSubmit}
						disabled={
							state.showLoading ||
							!state.dehornedOn ||
							state.selectedRows.length === 0 ||
							state.isSubmitting
						}
					>
						{state.isSubmitting ? 'Registrando...' : 'Confirmar descorne'}
					</Button>
				</Stack>
			</DialogActions>
		</Dialog>
	);
}
