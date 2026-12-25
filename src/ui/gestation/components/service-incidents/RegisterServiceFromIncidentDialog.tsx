import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Dialog, IconButton, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { type ServiceIncident, useRegisterServiceFromIncident } from '@/features/gestation/hooks/useServiceIncidents';
import { apiErrorData } from '@/ui/gestation/utils/apiError';
import { todayLocal } from '../service-orders/dialogs/create-order-v2/orderSheetDates';

interface RegisterServiceFromIncidentDialogProps {
	incident: ServiceIncident | null;
	onClose: () => void;
}

/**
 * «Registrar como servicio» (P13/P16): the crossing, or the conception outside its service, becomes a
 * registered service between two days. The bulls stay in their Torada; the females reach the tacto.
 */
export default function RegisterServiceFromIncidentDialog({
	incident,
	onClose
}: RegisterServiceFromIncidentDialogProps) {
	const { enqueueSnackbar } = useSnackbar();
	const register = useRegisterServiceFromIncident();
	const [startDate, setStartDate] = useState('');
	const [endDate, setEndDate] = useState('');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (incident) {
			// The day the bulls and females met (the crossing's date); the creation stamp is UTC and can be a day off.
			const metOn = typeof incident.metadata?.date === 'string' ? incident.metadata.date : null;
			setStartDate(metOn ?? todayLocal());
			setEndDate(todayLocal());
			setError(null);
		}
	}, [incident]);

	const handleConfirm = async () => {
		if (!incident) return;

		if (!startDate || !endDate) {
			setError('Indicá desde y hasta cuándo estuvieron juntos.');
			return;
		}

		try {
			const result = await register.mutateAsync({ incidentId: incident.id, startDate, endDate });
			const codes = result.data.map((order) => order.code).join(', ');
			enqueueSnackbar(`Servicio registrado: ${codes}.`, { variant: 'success' });
			onClose();
		} catch (err) {
			setError(apiErrorData(err).message || 'No se pudo registrar el servicio.');
		}
	};

	return (
		<Dialog
			open={incident !== null}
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
				<Typography
					variant="h6"
					sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}
				>
					Registrar como servicio
				</Typography>
				<IconButton
					size="small"
					onClick={onClose}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Stack
				spacing={2}
				sx={{ p: 3 }}
			>
				<Typography variant="body2">{incident?.detail}</Typography>
				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					Queda una orden registrada por lote, con esos toros. Los toros siguen en su Torada y las hembras
					pasan al tacto.
				</Alert>
				<Stack
					direction="row"
					spacing={2}
				>
					<TextField
						type="date"
						label="Juntos desde"
						variant="filled"
						fullWidth
						value={startDate}
						onChange={(e) => setStartDate(e.target.value)}
						InputLabelProps={{ shrink: true }}
						sx={{ bgcolor: 'action.hover' }}
					/>
					<TextField
						type="date"
						label="Hasta"
						variant="filled"
						fullWidth
						value={endDate}
						onChange={(e) => setEndDate(e.target.value)}
						InputLabelProps={{ shrink: true }}
						sx={{ bgcolor: 'action.hover' }}
					/>
				</Stack>
				{error && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{error}
					</Alert>
				)}
			</Stack>
			<Box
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
					onClick={onClose}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={handleConfirm}
					disabled={register.isPending}
					startIcon={
						register.isPending ? (
							<CircularProgress
								size={16}
								color="inherit"
							/>
						) : undefined
					}
					sx={{ px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					Registrar servicio
				</Button>
			</Box>
		</Dialog>
	);
}
