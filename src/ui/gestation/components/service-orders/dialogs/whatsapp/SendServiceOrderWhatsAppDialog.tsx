import { useEffect, useState } from 'react';
import {
	Alert,
	Box,
	Button,
	CircularProgress,
	Dialog,
	IconButton,
	MenuItem,
	TextField,
	Typography,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServiceOrderWhatsAppShare } from '@/features/gestation/hooks/useServiceOrderWhatsAppShare';
import { useEmployeeOptions } from '@/features/tasks/hooks/useTasks';

interface SendServiceOrderWhatsAppDialogProps {
	open: boolean;
	order: ServiceOrder;
	batchName: string;
	onClose: () => void;
}

const NONE = '';
const inputSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover' } } as const;

function apiErrorMessage(error: unknown): string {
	const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
	return message ?? 'No se pudo preparar el mensaje de WhatsApp.';
}

/**
 * Lets the operator pick a company staff member, review or adjust the formatted service order
 * message, and open WhatsApp Web/App synchronously with the recipient's phone prefilled.
 */
export default function SendServiceOrderWhatsAppDialog({
	open,
	order,
	batchName,
	onClose,
}: SendServiceOrderWhatsAppDialogProps) {
	const { data: employees = [], isLoading: isLoadingEmployees } = useEmployeeOptions();
	const [employeeId, setEmployeeId] = useState<number | null>(null);
	const [message, setMessage] = useState('');

	const share = useServiceOrderWhatsAppShare(open ? order.id : null, employeeId);

	useEffect(() => {
		if (!open) return;
		setEmployeeId(null);
		setMessage('');
	}, [open, order.id]);

	useEffect(() => {
		if (share.data) {
			setMessage(share.data.message);
		} else if (!employeeId) {
			setMessage('');
		}
	}, [share.data, employeeId]);

	const handleSend = () => {
		if (!share.data) return;
		const trimmed = message.trim();
		if (!trimmed) return;

		const url = `https://api.whatsapp.com/send?phone=${share.data.whatsapp_phone}&text=${encodeURIComponent(trimmed)}`;
		window.open(url, '_blank', 'noopener,noreferrer');
		toast.success(`Abriendo WhatsApp para ${share.data.employee.name}…`);
		onClose();
	};

	const canSend = Boolean(share.data && !share.isFetching && !share.isError && message.trim().length > 0);

	return (
		<Dialog
			open={open}
			onClose={onClose}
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
					borderColor: 'divider',
				}}
			>
				<Box>
					<Typography
						variant="h6"
						sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
					>
						Enviar orden por WhatsApp · {order.code}
					</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{batchName}
					</Typography>
				</Box>
				<IconButton
					onClick={onClose}
					sx={{ color: 'primary.main' }}
					aria-label="Cerrar"
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
				{!isLoadingEmployees && employees.length === 0 ? (
					<Alert
						severity="info"
						sx={{ fontSize: '0.82rem' }}
					>
						Todavía no hay miembros del personal cargados en la empresa. Podés agregarlos desde Configuración → Personal.
					</Alert>
				) : (
					<TextField
						select
						label="Miembro del personal"
						variant="filled"
						fullWidth
						value={employeeId ?? NONE}
						onChange={(event) => {
							const raw = event.target.value;
							setEmployeeId(raw === NONE ? null : Number(raw));
						}}
						disabled={isLoadingEmployees}
						helperText={
							share.data
								? `Destinatario: ${share.data.employee.name} (${share.data.employee.phone})`
								: 'Seleccioná a quién enviarle los detalles de esta orden.'
						}
						sx={inputSx}
					>
						<MenuItem value={NONE}>
							<em>Seleccionar personal…</em>
						</MenuItem>
						{employees.map((employee) => (
							<MenuItem
								key={employee.id}
								value={employee.id}
							>
								{employee.name}
							</MenuItem>
						))}
					</TextField>
				)}

				{share.isFetching && (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2, justifyContent: 'center' }}>
						<CircularProgress size={20} />
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Preparando detalles de la orden…
						</Typography>
					</Box>
				)}

				{share.isError && (
					<Alert
						severity="error"
						sx={{ fontSize: '0.82rem' }}
					>
						{apiErrorMessage(share.error)}
					</Alert>
				)}

				{share.data && !share.isFetching && (
					<TextField
						label="Mensaje a enviar"
						variant="filled"
						fullWidth
						multiline
						minRows={8}
						maxRows={14}
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						helperText="Podés revisar o ajustar el texto antes de abrir WhatsApp."
						sx={inputSx}
					/>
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
					alignItems: 'center',
				}}
			>
				<Button
					variant="text"
					onClick={onClose}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					color="success"
					onClick={handleSend}
					disabled={!canSend}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
					sx={{ px: 3, fontWeight: 700, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					Enviar por WhatsApp
				</Button>
			</Box>
		</Dialog>
	);
}
