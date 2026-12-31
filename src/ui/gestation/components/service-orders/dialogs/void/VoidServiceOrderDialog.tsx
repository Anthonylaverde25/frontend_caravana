import { useEffect, useState } from 'react';
import { Alert, Box, Button, Dialog, IconButton, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import { useStandingBreedingSteps } from '@/features/batches/hooks/useBreedingStep';
import { useServiceOrderPlace } from '@/features/gestation/hooks/useServiceIncidents';
import { useVoidServiceOrder, type ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';

interface VoidServiceOrderDialogProps {
	order: ServiceOrder;
	batchName: string;
	open: boolean;
	onClose: () => void;
}

const MIN_REASON = 5;

/**
 * "Anular orden": the order was loaded by mistake, so it is undone as if it never happened. The
 * backend refuses it when the order already produced something in the field (a tacto, a later
 * move of a bull): its message is shown here as it comes.
 */
export default function VoidServiceOrderDialog({ order, batchName, open, onClose }: VoidServiceOrderDialogProps) {
	const [reason, setReason] = useState('');
	const [reasonError, setReasonError] = useState<string | null>(null);
	const [serverError, setServerError] = useState<string | null>(null);
	const voidOrder = useVoidServiceOrder();
	const batchesThatWent = (destination: 'REPLACEMENT' | 'BREEDING') =>
		(order.batches ?? [])
			.filter((served) => served.heifer_destination === destination)
			.map((served) => served.batch_name ?? 'su lote');
	const breedingBatches = batchesThatWent('BREEDING');
	// The ones that left Invernada for Recría when they entered the service.
	const { data: steps = [] } = useStandingBreedingSteps(open ? { service_order_id: order.id } : null);
	const grownBatches = steps
		.filter((step) => step.kind === 'WHOLE_BATCH' && step.to_activity_name !== 'Cría')
		.map((step) => step.target_batch_name);
	// Undoing the step gives back the categories too: said once.
	const replacementBatches = batchesThatWent('REPLACEMENT').filter((name) => !grownBatches.includes(name));

	const { data: place } = useServiceOrderPlace(open ? order.id : null);
	const setAsideNotices = place?.set_aside_notices ?? [];

	useEffect(() => {
		if (open) {
			setReason('');
			setReasonError(null);
			setServerError(null);
		}
	}, [open]);

	const handleSubmit = async () => {
		if (reason.trim().length < MIN_REASON) {
			setReasonError('Contá en pocas palabras por qué se anula (al menos 5 letras).');
			return;
		}

		setServerError(null);

		try {
			await voidOrder.mutateAsync({ id: order.id, reason: reason.trim() });
			toast.success(`Orden ${order.code} anulada: los toros volvieron a su lote.`);
			onClose();
		} catch (error) {
			const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
			setServerError(message ?? 'No se pudo anular la orden.');
		}
	};

	return (
		<Dialog
			open={open}
			onClose={voidOrder.isPending ? undefined : onClose}
			maxWidth="sm"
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
					sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
				>
					Anular orden · {order.code}
				</Typography>
				<IconButton
					onClick={onClose}
					disabled={voidOrder.isPending}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
				<Alert
					severity="warning"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					La orden de {batchName} se deshace como si no hubiera pasado: los toros vuelven al lote del que
					vinieron y se borran sus movimientos de esta orden. La orden queda anulada en el historial, con su
					motivo.
				</Alert>
				{replacementBatches.length > 0 && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						Las vaquillonas de {replacementBatches.join(' y ')} que pasaron a Reposición siguen en
						Reposición. Si ya no van a ser madres, cambiales la categoría desde el lote.
					</Alert>
				)}
				{breedingBatches.length > 0 && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{breedingBatches.join(' y ')}{' '}
						{breedingBatches.length === 1 ? 'pasó a Cría y sigue' : 'pasaron a Cría y siguen'} en Cría. Si
						no correspondía, deshacé el paso a Cría desde el lote.
					</Alert>
				)}
				{grownBatches.length > 0 && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{grownBatches.join(' y ')}{' '}
						{grownBatches.length === 1
							? 'pasó de Invernada a Recría y sigue'
							: 'pasaron de Invernada a Recría y siguen'}{' '}
						en Recría. Si no correspondía, deshacé el paso a Recría desde el lote: vuelven también las
						categorías.
					</Alert>
				)}
				{setAsideNotices.map((notice) => (
					<Alert
						key={notice}
						severity="info"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{notice}
					</Alert>
				))}
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ fontSize: 'support' }}
				>
					No se puede anular si ya tiene tacto cargado o si algún toro se movió después.
				</Typography>
				<TextField
					label="Motivo de la anulación"
					value={reason}
					onChange={(event) => {
						setReason(event.target.value);
						setReasonError(null);
					}}
					error={reasonError !== null}
					helperText={reasonError ?? 'Por ejemplo: se cargó en el lote equivocado.'}
					variant="filled"
					fullWidth
					multiline
					minRows={2}
					autoFocus
					sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
				/>
				{serverError && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{serverError}
					</Alert>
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
					disabled={voidOrder.isPending}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					color="error"
					onClick={handleSubmit}
					disabled={voidOrder.isPending}
					sx={{ px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					{voidOrder.isPending ? 'Anulando…' : 'Anular orden'}
				</Button>
			</Box>
		</Dialog>
	);
}
