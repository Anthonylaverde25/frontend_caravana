import React, { useEffect, useState } from 'react';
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
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import { useExitSaleVoidPreview } from '@/features/exit-orders/hooks/useExitOrders';
import { useVoidExitSale } from '@/features/exit-orders/hooks/useExitOrderMutations';
import { type ExitOrder, exitErrorBody } from '@/features/exit-orders/types';
import VoidExitSaleEffects from './VoidExitSaleEffects';

interface VoidExitSaleDialogProps {
	order: ExitOrder | null;
	onClose: () => void;
}

/**
 * «Anular venta»: shows what goes back where, asks why, and has a DTE already loaded
 * acknowledged. Validated on click; the backend answer lands on the dialog.
 */
export const VoidExitSaleDialog: React.FC<VoidExitSaleDialogProps> = ({ order, onClose }) => {
	const preview = useExitSaleVoidPreview(order?.id ?? null);
	const voidSale = useVoidExitSale();
	const [reason, setReason] = useState('');
	const [dteAcknowledged, setDteAcknowledged] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		setReason('');
		setDteAcknowledged(false);
		setErrors({});
	}, [order?.id]);

	const submit = () => {
		if (!order || !preview.data) return;

		const local: Record<string, string> = {};

		if (!reason.trim()) local.reason = 'Indicá el motivo.';

		if (preview.data.dte_numbers.length > 0 && !dteAcknowledged)
			local.dte_acknowledged = 'Confirmá que vas a anular el DTE en SENASA.';

		setErrors(local);

		if (Object.keys(local).length > 0 || !preview.data.can_void) return;

		voidSale.mutate(
			{ id: order.id, reason: reason.trim(), dte_acknowledged: dteAcknowledged },
			{
				onSuccess: onClose,
				onError: (error) => {
					const body = exitErrorBody(error);
					const messages = Object.values(body?.errors ?? {}).flat();
					setErrors({ general: messages.join(' ') || body?.message || 'No se pudo anular la venta.' });
				}
			}
		);
	};

	return (
		<Dialog
			open={order != null}
			onClose={onClose}
			fullWidth
			maxWidth="sm"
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
					sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
				>
					Anular venta ·{' '}
					<Box
						component="span"
						sx={{ fontVariantNumeric: 'tabular-nums' }}
					>
						{order?.code}
					</Box>
				</Typography>
				<IconButton
					onClick={onClose}
					size="small"
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2}>
					{errors.general && (
						<Alert
							severity="error"
							sx={{ borderRadius: '6px' }}
						>
							{errors.general}
						</Alert>
					)}
					{preview.isLoading && (
						<Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
							<CircularProgress size={24} />
						</Box>
					)}
					{preview.isError && (
						<Alert
							severity="error"
							sx={{ borderRadius: '6px' }}
						>
							{exitErrorBody(preview.error)?.message ?? 'No se pudo leer qué deshace la anulación.'}
						</Alert>
					)}
					{preview.data && (
						<VoidExitSaleEffects
							preview={preview.data}
							dteAcknowledged={dteAcknowledged}
							onAcknowledgeDte={setDteAcknowledged}
							dteError={errors.dte_acknowledged}
						/>
					)}
					{preview.data?.can_void && (
						<TextField
							label="Motivo"
							placeholder="Error de carga, la venta se cayó…"
							variant="filled"
							fullWidth
							multiline
							minRows={2}
							value={reason}
							onChange={(e) => setReason(e.target.value)}
							InputProps={filledInputProps}
							error={!!errors.reason}
							helperText={errors.reason}
						/>
					)}
				</Stack>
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
					onClick={onClose}
					variant="text"
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				{preview.data?.can_void && (
					<Button
						onClick={submit}
						disabled={voidSale.isPending}
						variant="contained"
						color="error"
						sx={{
							px: 3.5,
							fontWeight: 600,
							borderRadius: '6px',
							textTransform: 'none',
							boxShadow: 'none'
						}}
					>
						{voidSale.isPending ? 'Anulando...' : 'Anular venta'}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
};

export default VoidExitSaleDialog;
