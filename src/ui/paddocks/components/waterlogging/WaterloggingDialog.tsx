import { InputAdornment, Stack, TextField } from '@mui/material';
import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { useWaterloggingForm } from './useWaterloggingForm';
import WaterDateField from './WaterDateField';
import WaterloggingExtentOptions from './WaterloggingExtentOptions';

interface WaterloggingDialogProps {
	paddock: { id: number; name: string; areaHa: string | null };
	/** The record being corrected; null for a new one. */
	water: PaddockWaterlogging | null;
	/** The water already left: a past one, or a closed record being corrected. */
	ended: boolean;
	onClose: () => void;
}

function titleOf(name: string, correcting: boolean, ended: boolean): string {
	if (correcting) return `Corregir anegamiento de ${name}`;

	return ended ? `Cargar anegamiento anterior de ${name}` : `Marcar ${name} como anegado`;
}

/** «Marcar anegado»: how much the water took, since when and, if known, its hectares. */
export default function WaterloggingDialog({ paddock, water, ended, onClose }: WaterloggingDialogProps) {
	const form = useWaterloggingForm({ paddock, water, ended, onDone: onClose });
	const { extent, startedOn, endedOn, area, notes } = form.values;
	const declared = formatHa(paddock.areaHa);

	return (
		<CatalogDialogFrame
			open
			title={titleOf(paddock.name, water !== null, ended)}
			onClose={onClose}
			onSubmit={form.submit}
			submitLabel={water || ended ? 'Guardar' : 'Marcar anegado'}
			pending={form.isPending}
			error={form.domain}
		>
			<Stack spacing={2.5}>
				<WaterloggingExtentOptions
					question={ended ? '¿Cuánto había tomado el agua?' : '¿Cuánto tomó el agua?'}
					value={extent}
					onChange={form.setExtent}
					error={form.errors.extent}
				/>
				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={2}
				>
					<WaterDateField
						label="Primer día con agua"
						value={startedOn}
						onChange={form.setStartedOn}
						error={form.errors.started_on}
					/>
					{ended && (
						<WaterDateField
							label="Primer día sin agua"
							value={endedOn}
							onChange={form.setEndedOn}
							error={form.errors.ended_on}
						/>
					)}
				</Stack>
				{extent === 'PARTIAL' && (
					<TextField
						label="Superficie con agua (opcional)"
						variant="filled"
						fullWidth
						value={area}
						onChange={(event) => form.setArea(event.target.value)}
						error={!!form.errors.area_ha}
						helperText={
							form.errors.area_ha ??
							(declared
								? `El potrero tiene ${declared}. Un aproximado alcanza.`
								: 'Un aproximado alcanza.')
						}
						slotProps={{
							htmlInput: { inputMode: 'decimal' },
							input: {
								sx: { bgcolor: 'action.hover' },
								endAdornment: <InputAdornment position="end">ha</InputAdornment>
							}
						}}
					/>
				)}
				<TextField
					label="Observaciones (opcional)"
					variant="filled"
					fullWidth
					multiline
					minRows={2}
					value={notes}
					onChange={(event) => form.setNotes(event.target.value)}
					error={!!form.errors.notes}
					helperText={form.errors.notes}
					slotProps={{ input: { sx: { bgcolor: 'action.hover' } } }}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
