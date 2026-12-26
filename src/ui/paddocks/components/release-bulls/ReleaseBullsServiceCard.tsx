import { Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { filledInputProps, sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { addDaysToDay, SERVICE_DURATIONS } from '@/core/service-orders/domain/rules/servicePeriod';
import type { ReleaseBullsWizard } from './useReleaseBullsWizard';

/** "2. Servicio" of «Soltar toros»: the dates, the mode and the notes of the order. */
export default function ReleaseBullsServiceCard({ wizard }: { wizard: ReleaseBullsWizard }) {
	const { plannedStartDate, plannedEndDate } = wizard;

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>2. Servicio</Typography>
			<Stack
				spacing={1.5}
				sx={{ mt: 1.5 }}
			>
				<TextField
					label="Inicio"
					type="date"
					variant="filled"
					fullWidth
					value={plannedStartDate}
					onChange={(e) => wizard.setPlannedStartDate(e.target.value)}
					InputLabelProps={{ shrink: true }}
					InputProps={filledInputProps}
				/>
				<TextField
					label="Retiro estimado"
					type="date"
					variant="filled"
					fullWidth
					value={plannedEndDate}
					onChange={(e) => wizard.setPlannedEndDate(e.target.value)}
					InputLabelProps={{ shrink: true }}
					InputProps={filledInputProps}
				/>
				<Stack
					direction="row"
					spacing={1}
				>
					{SERVICE_DURATIONS.map((days) => {
						const end = plannedStartDate ? addDaysToDay(plannedStartDate, days) : '';

						return (
							<Button
								key={days}
								size="small"
								fullWidth
								variant="outlined"
								color={end === plannedEndDate ? 'primary' : 'inherit'}
								disabled={!plannedStartDate}
								onClick={() => wizard.setPlannedEndDate(end)}
								sx={{
									textTransform: 'none',
									fontWeight: 600,
									borderRadius: '6px'
								}}
							>
								{`${days} días`}
							</Button>
						);
					})}
				</Stack>
				<TextField
					select
					label="Modalidad"
					variant="filled"
					fullWidth
					value={wizard.serviceType}
					onChange={(e) => wizard.setServiceType(e.target.value as ReleaseBullsWizard['serviceType'])}
					InputProps={filledInputProps}
				>
					<MenuItem value="multi">Colectivo / Multi-Toro</MenuItem>
					<MenuItem value="single">Individual (un reproductor)</MenuItem>
					<MenuItem value="rotation">Rotación periódica</MenuItem>
				</TextField>
				<TextField
					label="Observaciones"
					variant="filled"
					fullWidth
					multiline
					minRows={2}
					value={wizard.observations}
					onChange={(e) => wizard.setObservations(e.target.value)}
					InputProps={filledInputProps}
				/>
			</Stack>
		</Paper>
	);
}
