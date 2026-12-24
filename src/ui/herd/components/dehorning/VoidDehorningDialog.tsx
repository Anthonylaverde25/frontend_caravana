import { useEffect, useState } from 'react';
import type { AxiosError } from 'axios';
import {
	Alert,
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	Stack,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { DehorningRecord } from '@/core/caravans/domain/entities/Dehorning';
import { useVoidDehorning } from '@/features/caravans/hooks/useDehorning';
import { formatDate } from '@/ui/herd/utils/herdFormat';

interface VoidDehorningCaravan {
	id: number;
	identification?: string | null;
	dehorning?: DehorningRecord | null;
}

interface VoidDehorningDialogProps {
	open: boolean;
	onClose: () => void;
	caravan: VoidDehorningCaravan;
}

const filledSx = {
	'& .MuiFilledInput-root': {
		bgcolor: (theme: { palette: { action: { hover: string } } }) => theme.palette.action.hover,
		borderRadius: '6px'
	}
} as const;

/** Individual confirmation modal to void an active dehorning record. */
export default function VoidDehorningDialog({ open, onClose, caravan }: VoidDehorningDialogProps) {
	const voidDehorning = useVoidDehorning();
	const [reason, setReason] = useState('');
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;

		setReason('');
		setErrorMessage(null);
	}, [open]);

	const record = caravan.dehorning;
	const animalLabel = caravan.identification || 'Cría sin caravana';

	const handleSubmit = () => {
		if (!record) return;

		setErrorMessage(null);

		voidDehorning.mutate(
			{ id: record.id, reason: reason.trim() || null },
			{
				onSuccess: () => onClose(),
				onError: (err) => {
					const axiosErr = err as AxiosError<{ message?: string }>;
					setErrorMessage(axiosErr?.response?.data?.message || 'No se pudo anular el descorne.');
				}
			}
		);
	};

	return (
		<Dialog
			open={open}
			onClose={voidDehorning.isPending ? undefined : onClose}
			maxWidth="xs"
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
					<Typography sx={{ fontSize: 'section', fontWeight: 600 }}>Anular descorne</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{animalLabel}
					</Typography>
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					disabled={voidDehorning.isPending}
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent dividers>
				<Stack spacing={2}>
					{errorMessage && <Alert severity="error">{errorMessage}</Alert>}

					{record && (
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Registrado el <strong>{formatDate(record.dehorned_on)}</strong>
							{record.method_label ? ` · ${record.method_label}` : ''}.
						</Typography>
					)}

					<Alert severity="info">
						El animal volverá al estado &quot;Sin descorne registrado&quot; y mantendrá su categoría actual.
					</Alert>

					<TextField
						label="Motivo de anulación (opcional)"
						size="small"
						variant="filled"
						fullWidth
						multiline
						minRows={2}
						maxRows={3}
						value={reason}
						onChange={(e) => setReason(e.target.value)}
						placeholder="Ej: Error de carga de caravana"
						inputProps={{ maxLength: 255 }}
						InputProps={{ disableUnderline: true }}
						sx={filledSx}
					/>
				</Stack>
			</DialogContent>

			<DialogActions sx={{ px: 3, py: 2 }}>
				<Button
					onClick={onClose}
					disabled={voidDehorning.isPending}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					color="error"
					onClick={handleSubmit}
					disabled={!record || voidDehorning.isPending}
				>
					{voidDehorning.isPending ? 'Anulando...' : 'Anular descorne'}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
