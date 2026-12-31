import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { type ServiceIncident, useMarkBullsSeparated } from '@/features/gestation/hooks/useServiceIncidents';
import { apiErrorData } from '@/ui/gestation/utils/apiError';
import YesNoAnswer from '@/ui/paddocks/components/move/bulls/YesNoAnswer';

const buttonSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/** «Ya los separé»: whether the loose bulls were with the females at all and, if so, until what day. */
export default function BullsSeparatedForm({ incident, onClose }: { incident: ServiceIncident; onClose: () => void }) {
	const { enqueueSnackbar } = useSnackbar();
	const separated = useMarkBullsSeparated();
	const [together, setTogether] = useState<boolean | null>(null);
	const [day, setDay] = useState('');
	const [error, setError] = useState<string | null>(null);
	const since = typeof incident.metadata?.date === 'string' ? incident.metadata.date : undefined;

	const confirm = async () => {
		if (together === null) return setError('Decí si llegaron a estar juntos.');

		if (together && !day) return setError('Indicá qué día se separaron.');

		try {
			await separated.mutateAsync({ incidentId: incident.id, wereTogether: together, separatedOn: together ? day : null });
			enqueueSnackbar('Novedad resuelta.', { variant: 'success' });
			onClose();
		} catch (err) {
			setError(apiErrorData(err).message || 'No se pudo resolver la novedad.');
		}
	};

	return (
		<Stack spacing={1}>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>¿Llegaron a estar juntos?</Typography>
			{/* Room for the radios: the message of the alert clips what sticks out of it. */}
			<Box sx={{ pl: 1.5 }}>
				<YesNoAnswer
					value={together}
					onChange={(answer) => {
						setTogether(answer);
						setError(null);
					}}
					yes="Sí: siguen como posibles padres de esos días"
					no="No: no cuentan como posibles padres"
				/>
			</Box>
			{together && (
				<TextField
					type="date"
					label="Se separaron el"
					variant="filled"
					size="small"
					value={day}
					onChange={(e) => {
						setDay(e.target.value);
						setError(null);
					}}
					InputProps={{ sx: { bgcolor: 'action.hover' } }}
					inputProps={{ min: since, max: todayLocal() }}
					InputLabelProps={{ shrink: true }}
					sx={{ maxWidth: 240 }}
				/>
			)}
			{error && <Typography sx={{ fontSize: 'support', color: 'error.main' }}>{error}</Typography>}
			<Stack
				direction="row"
				spacing={1}
			>
				<Button
					size="small"
					variant="contained"
					disabled={separated.isPending}
					sx={buttonSx}
					onClick={confirm}
				>
					Guardar
				</Button>
				<Button
					size="small"
					variant="text"
					sx={buttonSx}
					onClick={onClose}
				>
					Cancelar
				</Button>
			</Stack>
		</Stack>
	);
}
