import { useState } from 'react';
import { Alert, Box, CircularProgress, TextField, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import {
	useSaveServiceReminderSettings,
	useServiceReminderSettings
} from '@/features/service-reminders/useServiceReminderSettings';
import SettingsSection from '../SettingsSection';
import SettingsDraftBar from '../SettingsDraftBar';

const MAX_DAYS = 90;

/** A whole number of days from 0 (off) to MAX_DAYS, said in plain words; the server checks again. */
const problemOf = (value: string): string | null => {
	const days = Number(value);

	if (value.trim() === '' || !Number.isInteger(days) || days < 0) return 'Indicá un número entero de días; 0 lo apaga.';

	if (days > MAX_DAYS) return `No puede espaciarse más de ${MAX_DAYS} días.`;

	return null;
};

/**
 * "Recordatorio de servicio" (Potreros, P27): every N days the person responsible for a running
 * natural service is asked by WhatsApp whether the batches and the bulls are still together where the
 * system says. Two reminders without an answer leave a novedad on the order.
 */
export default function ServiceReminderSection() {
	const { data, isLoading, isError } = useServiceReminderSettings();
	const save = useSaveServiceReminderSettings();
	const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const stored = data ? String(data.days) : '';
	// Only the edit lives in state: until something is typed, the section shows what is stored.
	const [edited, setEdited] = useState<string | null>(null);
	const [tried, setTried] = useState(false);
	const value = edited ?? stored;
	const problem = problemOf(value);
	const dirty = edited !== null && edited !== stored;

	const handleSave = () => {
		setTried(true);

		if (problem) return;

		save.mutate(Number(value), {
			onSuccess: () => {
				setEdited(null);
				setTried(false);
			}
		});
	};

	return (
		<SettingsSection id="service-reminder">
			{isLoading ? (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
					<CircularProgress size={28} />
				</Box>
			) : isError ? (
				<Alert
					severity="error"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					No se pudo cargar el recordatorio de servicio.
				</Alert>
			) : (
				<>
					<TextField
						label="Preguntar cada (días)"
						type="number"
						variant="filled"
						disabled={readOnly}
						value={value}
						onChange={(e) => setEdited(e.target.value)}
						error={tried && Boolean(problem)}
						helperText={tried && problem ? problem : value === '0' ? 'Apagado: no se manda ningún recordatorio.' : ' '}
						inputProps={{ min: 0, max: MAX_DAYS, step: 1 }}
						sx={{ maxWidth: 260, '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
					/>
					<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
						Cada tantos días desde el inicio del servicio (o desde el último recordatorio), el responsable de
						la orden recibe por WhatsApp «¿Siguen juntos en el potrero los lotes y los toros?» con Sí y Hubo
						cambios. Si responde que hubo cambios, el asistente le pregunta qué cambió y lo registra con su
						confirmación. Dos recordatorios sin respuesta dejan una novedad en la orden. Sin responsable con
						WhatsApp, el recordatorio cuenta como no respondido.
					</Typography>
					{dirty && !readOnly && (
						<SettingsDraftBar
							message="Recordatorio de servicio sin guardar."
							isPending={save.isPending}
							onDiscard={() => {
								setEdited(null);
								setTried(false);
							}}
							onSave={handleSave}
						/>
					)}
				</>
			)}
		</SettingsSection>
	);
}
