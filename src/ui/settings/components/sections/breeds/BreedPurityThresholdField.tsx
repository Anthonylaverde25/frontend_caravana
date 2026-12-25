import { useState } from 'react';
import { Alert, Box, CircularProgress, MenuItem, TextField, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useBreedPurityThreshold, useSaveBreedPurityThreshold } from '@/features/breeds/useBreedPurityThreshold';
import { formatBreedPercent } from '@/ui/breeds/breedCompositionFormat';
import SettingsDraftBar from '../../SettingsDraftBar';

/**
 * "Considerar raza pura desde": from what share of one breed a calf born here is that breed instead
 * of Cruza. One for pure and synthetic breeds; it only applies to the calvings registered from now.
 */
export default function BreedPurityThresholdField() {
	const { data, isLoading, isError } = useBreedPurityThreshold();
	const save = useSaveBreedPurityThreshold();
	const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const [edited, setEdited] = useState<number | null>(null);
	const value = edited ?? data?.share ?? '';
	const dirty = edited !== null && edited !== data?.share;

	if (isLoading) {
		return (
			<Box sx={{ display: 'flex', py: 2 }}>
				<CircularProgress size={22} />
			</Box>
		);
	}

	if (isError || !data) {
		return (
			<Alert
				severity="error"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				No se pudo cargar el umbral de pureza.
			</Alert>
		);
	}

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
			<TextField
				select
				label="Considerar raza pura desde"
				variant="filled"
				disabled={readOnly}
				value={value}
				onChange={(e) => setEdited(Number(e.target.value))}
				sx={{ width: 300, '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
			>
				{data.options.map((option) => (
					<MenuItem
						key={option.share}
						value={option.share}
					>
						{formatBreedPercent(option.percent)} ({option.fraction}){option.is_default ? ' · por defecto' : ''}
					</MenuItem>
				))}
			</TextField>
			<Typography sx={{ fontSize: 'support', color: 'text.secondary', maxWidth: 620 }}>
				Una cría nacida en el campo lleva la mitad de la composición de su padre y la mitad de la de su madre. Si
				una raza llega a este porcentaje, la cría es de esa raza; si no, es Cruza con sus porcentajes. Vale para
				los partos que se registren desde ahora: los animales ya registrados conservan su raza.
			</Typography>
			{dirty && !readOnly && (
				<SettingsDraftBar
					message="Umbral de pureza sin guardar."
					isPending={save.isPending}
					onDiscard={() => setEdited(null)}
					onSave={() => save.mutate(edited, { onSuccess: () => setEdited(null) })}
				/>
			)}
		</Box>
	);
}
