import { useMemo } from 'react';
import { Alert, Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { coverLabel, type PastUsePeriod, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { formatDate, todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { useForages } from '@/features/forages/hooks/useForages';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import CoverForagesField from './CoverForagesField';
import LandUseOptions from './LandUseOptions';
import { useRegisterCoverForm } from './useRegisterCoverForm';

interface RegisterCoverDialogProps {
	paddock: { id: number; name: string };
	/** What it is used for today; registering another one closes it. */
	current: PaddockCover | null;
	/** For a use that already ended: the period proposed for it. */
	past?: PastUsePeriod | null;
	onClose: () => void;
}

/** «Registrar uso»: what the paddock is for, since when, and its plants. One window, one save. */
export default function RegisterCoverDialog(props: RegisterCoverDialogProps) {
	const { paddock, current, past = null, onClose } = props;
	const { data: forages = [] } = useForages();
	const form = useRegisterCoverForm({ paddock, current, past, onDone: onClose });
	const { landUse, startedOn, startUnknown, endedOn, notes, start } = form.values;
	const replaced = past ? null : current;
	// Said only when it can be true: the new use starts after the current one.
	const closesOn = start && start > (replaced?.startedOn ?? '') ? start : null;
	const options = useMemo(
		() => forages.filter((f) => f.isActive || replaced?.forages.some((had) => had.forageId === f.id)),
		[forages, replaced]
	);

	const dateField = (label: string, value: string, onChange: (value: string) => void, error?: string) => (
		<TextField
			type="date"
			label={label}
			variant="filled"
			fullWidth
			value={value}
			onChange={(event) => onChange(event.target.value)}
			error={!!error}
			helperText={error}
			slotProps={{
				inputLabel: { shrink: true },
				input: { sx: { bgcolor: 'action.hover' } },
				htmlInput: { max: todayIso() }
			}}
		/>
	);

	return (
		<CatalogDialogFrame
			open
			title={past ? `Cargar uso anterior de ${paddock.name}` : `Registrar uso de ${paddock.name}`}
			onClose={onClose}
			onSubmit={form.submit}
			submitLabel={past ? 'Cargar uso' : 'Registrar uso'}
			pending={form.isPending}
			error={form.domain}
		>
			<Stack spacing={2.5}>
				<LandUseOptions
					question={past ? '¿Para qué estaba el potrero?' : '¿Para qué está el potrero?'}
					value={landUse}
					onChange={form.setLandUse}
					error={form.errors.land_use}
				/>
				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={2}
				>
					{startUnknown ? (
						// It keeps its place, so the end is not taken for the start.
						<TextField
							label="¿Desde cuándo?"
							variant="filled"
							fullWidth
							disabled
							value="Sin fecha"
						/>
					) : (
						dateField('¿Desde cuándo?', startedOn, form.setStartedOn, form.errors.started_on)
					)}
					{past && dateField('¿Hasta cuándo?', endedOn, form.setEndedOn, form.errors.ended_on)}
				</Stack>
				{replaced && (
					<Alert
						severity="info"
						sx={{ fontSize: '0.8rem', py: 0.5 }}
					>
						{closesOn ? `El ${formatDate(closesOn)} se cierra` : 'Al empezar el nuevo se cierra'}
						{` lo que tiene hoy: ${coverLabel(replaced)}, ${sinceText(replaced)}.`}
					</Alert>
				)}
				{(past ? !past.startedOn : !current) && (
					<FormControlLabel
						control={
							<Checkbox
								size="small"
								checked={startUnknown}
								onChange={(event) => form.setStartUnknown(event.target.checked)}
							/>
						}
						label="No sé desde cuándo"
						slotProps={{ typography: { sx: { fontSize: '0.875rem' } } }}
						sx={{ mt: '4px !important' }}
					/>
				)}
				{startUnknown && form.errors.started_on && <Alert severity="error">{form.errors.started_on}</Alert>}
				{landUse && (
					<CoverForagesField
						landUse={landUse}
						options={options}
						plants={form.plants}
						past={!!past}
						current={replaced}
						errors={form.errors}
					/>
				)}
				<TextField
					label="Notas (opcional)"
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
