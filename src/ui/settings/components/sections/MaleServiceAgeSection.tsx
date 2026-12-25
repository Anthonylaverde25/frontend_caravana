import { useState } from 'react';
import { Alert, Box, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useMaleServiceAge, useSaveMaleServiceAge } from '@/features/male-exposure/useMaleServiceAge';
import type { MaleServiceAgeSettings } from '@/features/male-exposure/types';
import SettingsSection from '../SettingsSection';
import SettingsDraftBar from '../SettingsDraftBar';

type Field = keyof MaleServiceAgeSettings;

const FIELDS: { key: Field; label: string; min: number; max: number }[] = [
	{ key: 'service_age_months', label: 'Puede servir desde (meses)', min: 6, max: 18 },
	{ key: 'warning_months', label: 'Avisar antes (meses)', min: 0, max: 3 }
];

/** A whole number of months within the range, said in plain words; the server checks again. */
const problemOf = (value: string, { min, max }: { min: number; max: number }): string | null => {
	const months = Number(value);

	return value.trim() === '' || !Number.isInteger(months) || months < min || months > max
		? `Indicá un número entero de ${min} a ${max}.`
		: null;
};

/** "Por defecto 10": what the warning will do with the typed values, in the rancher's words. */
const consequence = (age: number, warning: number): string =>
	warning === 0
		? `Se avisa cuando el macho cumple ${age} meses.`
		: `Se avisa desde los ${age - warning} meses, para castrarlo o separarlo a tiempo.`;

/**
 * "Machos sin castrar": from what age the company takes an entire male as able to serve, and how
 * long before it is warned about when he lives with females. A male without a birth date is always
 * shown, for the rancher to judge.
 */
export default function MaleServiceAgeSection() {
	const { data, isLoading, isError } = useMaleServiceAge();
	const save = useSaveMaleServiceAge();
	const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	// Only the edits live in state: until something is typed, the section shows what is stored.
	const [edited, setEdited] = useState<Partial<Record<Field, string>>>({});
	const [tried, setTried] = useState(false);
	const valueOf = (key: Field) => edited[key] ?? (data ? String(data[key]) : '');
	const dirty = FIELDS.some((f) => edited[f.key] !== undefined && edited[f.key] !== String(data?.[f.key]));
	const invalid = FIELDS.some((f) => problemOf(valueOf(f.key), f));

	const reset = () => {
		setEdited({});
		setTried(false);
	};

	const handleSave = () => {
		setTried(true);

		if (invalid) return;

		save.mutate(
			{
				service_age_months: Number(valueOf('service_age_months')),
				warning_months: Number(valueOf('warning_months'))
			},
			{ onSuccess: reset }
		);
	};

	return (
		<SettingsSection id="male-service-age">
			{isLoading ? (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
					<CircularProgress size={28} />
				</Box>
			) : isError ? (
				<Alert
					severity="error"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					No se pudo cargar la edad de servicio.
				</Alert>
			) : (
				<>
					<Stack
						direction={{ xs: 'column', sm: 'row' }}
						spacing={2}
					>
						{FIELDS.map((f) => {
							const problem = tried ? problemOf(valueOf(f.key), f) : null;

							return (
								<TextField
									key={f.key}
									label={f.label}
									type="number"
									variant="filled"
									disabled={readOnly}
									value={valueOf(f.key)}
									onChange={(e) => setEdited((prev) => ({ ...prev, [f.key]: e.target.value }))}
									error={Boolean(problem)}
									helperText={problem ?? `De ${f.min} a ${f.max}`}
									inputProps={{ min: f.min, max: f.max, step: 1 }}
									sx={{ width: 260, '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
								/>
							);
						})}
					</Stack>
					<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
						{!invalid &&
							`${consequence(Number(valueOf('service_age_months')), Number(valueOf('warning_months')))} `}
						El aviso aparece en el potrero y en el lote cuando un macho sin castrar está junto a hembras que
						puede preñar. No bloquea nada. Si no tiene fecha de nacimiento, se avisa igual para que lo
						revises. Al buscar el padre de una cría no se descarta a ningún macho de 10 meses o más, aunque
						acá pongas una edad mayor.
					</Typography>
					{dirty && !readOnly && (
						<SettingsDraftBar
							message="Edad de servicio sin guardar."
							isPending={save.isPending}
							onDiscard={reset}
							onSave={handleSave}
						/>
					)}
				</>
			)}
		</SettingsSection>
	);
}
