import React, { useEffect, useState } from 'react';
import {
	Alert,
	Box,
	Button,
	CircularProgress,
	Dialog,
	IconButton,
	MenuItem,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';

export interface WhatsAppSharePayload {
	employee: {
		id: number;
		name: string;
		phone: string;
	};
	whatsapp_phone: string;
	message: string;
	whatsapp_url: string;
}

export interface OrderWhatsAppSharePayload extends WhatsAppSharePayload {
	order_id: number;
	order_code: string;
}

interface ShareOrderWhatsAppDialogProps {
	open: boolean;
	title?: string;
	subtitle?: string;
	employeeId: number | null;
	onEmployeeChange: (employeeId: number | null) => void;
	share: {
		data?: WhatsAppSharePayload;
		isFetching: boolean;
		isError: boolean;
		error: unknown;
	};
	onSent?: (employeeId: number) => void;
	onClose: () => void;
}

const NONE = '';
const inputSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover' } } as const;

function apiErrorMessage(error: unknown): string {
	const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
	return message ?? 'No se pudo preparar el mensaje de WhatsApp.';
}

/**
 * Reusable WhatsApp delegation dialog for any firm order: preselects the assigned staff member,
 * previews/edits the field summary, opens WhatsApp Web/App, and notifies the caller to log it.
 */
export const ShareOrderWhatsAppDialog: React.FC<ShareOrderWhatsAppDialogProps> = ({
	open,
	title = 'Enviar orden por WhatsApp',
	subtitle,
	employeeId,
	onEmployeeChange,
	share,
	onSent,
	onClose
}) => {
	const { data: employees = [], isLoading: isLoadingEmployees } = useEmployeeOptions(open);
	const [message, setMessage] = useState('');

	useEffect(() => {
		if (!open) {
			setMessage('');
		}
	}, [open]);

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
		onSent?.(share.data.employee.id);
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
					borderColor: 'divider'
				}}
			>
				<Box sx={{ minWidth: 0 }}>
					<Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}>
						{title}
					</Typography>
					{subtitle && (
						<Typography variant="caption" color="text.secondary">
							{subtitle}
						</Typography>
					)}
				</Box>
				<IconButton size="small" onClick={onClose} aria-label="Cerrar">
					<FuseSvgIcon size={20} color="primary">
						heroicons-outline:x-mark
					</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
				<TextField
					select
					fullWidth
					variant="filled"
					label="Enviar a (Personal)"
					value={employeeId ?? NONE}
					disabled={isLoadingEmployees}
					onChange={(e) => onEmployeeChange(e.target.value === NONE ? null : Number(e.target.value))}
					helperText="Elegí el miembro del personal; el mensaje se abrirá directo en su WhatsApp."
					SelectProps={{ MenuProps: { sx: { zIndex: 10001 } } }}
					sx={inputSx}
				>
					<MenuItem value={NONE}>
						<em>{isLoadingEmployees ? 'Cargando personal…' : 'Seleccionar personal…'}</em>
					</MenuItem>
					{employees.map((emp) => (
						<MenuItem key={emp.id} value={emp.id}>
							{emp.name}
						</MenuItem>
					))}
				</TextField>

				{share.isFetching && (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2, justifyContent: 'center' }}>
						<CircularProgress size={18} />
						<Typography variant="body2" color="text.secondary">
							Preparando mensaje…
						</Typography>
					</Box>
				)}

				{share.isError && employeeId !== null && (
					<Alert severity="error" sx={{ fontSize: 'support', py: 0.5 }}>
						{apiErrorMessage(share.error)}
					</Alert>
				)}

				{share.data && !share.isFetching && !share.isError && (
					<>
						<Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
							Destinatario: <strong>{share.data.employee.name}</strong> ({share.data.employee.phone})
						</Alert>
						<TextField
							label="Mensaje a enviar"
							variant="filled"
							fullWidth
							multiline
							minRows={6}
							maxRows={14}
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							sx={inputSx}
						/>
					</>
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
				<Button variant="text" onClick={onClose} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
					Cancelar
				</Button>
				<Button
					variant="contained"
					disabled={!canSend}
					onClick={handleSend}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:paper-airplane</FuseSvgIcon>}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3,
						fontWeight: 600,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Abrir WhatsApp
				</Button>
			</Box>
		</Dialog>
	);
};

export default ShareOrderWhatsAppDialog;
