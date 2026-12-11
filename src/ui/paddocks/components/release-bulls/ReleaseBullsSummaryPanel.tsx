import { Alert, Box, Button, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { assessBullRatio } from '@/core/caravans/domain/rules/assessBullRatio';
import PostpartumRestNotice from '@/ui/gestation/components/postpartum-rest/PostpartumRestNotice';
import ServicePlaceSection from '@/ui/gestation/components/service-place/ServicePlaceSection';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import type { ReleaseBullsWizard } from './useReleaseBullsWizard';

interface ReleaseBullsSummaryPanelProps {
	wizard: ReleaseBullsWizard;
	place: ServicePlaceStep;
	rest: {
		taken: React.ComponentProps<typeof PostpartumRestNotice>['females'];
		restDays: number;
		accepted: boolean;
		setAccepted: (accepted: boolean) => void;
	};
}

function addDaysIso(isoDate: string, days: number): string {
	const [y, m, d] = isoDate.split('-').map(Number);
	if (!y || !m || !d) return isoDate;
	const date = new Date(Date.UTC(y, m - 1, d + days));
	return date.toISOString().split('T')[0];
}

/**
 * Right-hand live summary, service parameters, place review, and postpartum rest checks
 * for «Soltar toros».
 */
export default function ReleaseBullsSummaryPanel({ wizard, place, rest }: ReleaseBullsSummaryPanelProps) {
	const { ratio, level, warning: ratioWarning } = assessBullRatio(
		wizard.selectedMaleIds.length,
		wizard.exposedCount
	);

	const ratioAccent =
		level === 'LOW' || level === 'HIGH' ? '#B45309' : level === 'OK' ? '#15803D' : '#64748B';

	const applyDuration = (days: number) => {
		if (!wizard.plannedStartDate) return;
		wizard.setPlannedEndDate(addDaysIso(wizard.plannedStartDate, days));
	};

	const metrics = [
		{ label: 'Vientres vacíos', value: String(wizard.exposedCount), accent: '#166534' },
		{ label: 'Toros', value: String(wizard.selectedMaleIds.length), accent: '#0369A1' },
		{ label: 'Ratio', value: `${ratio}%`, accent: ratioAccent }
	];

	return (
		<Stack spacing={2}>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'repeat(3, 1fr)',
					gap: 1
				}}
			>
				{metrics.map((metric) => (
					<Box
						key={metric.label}
						sx={(theme) => ({
							px: 1.25,
							py: 1,
							borderRadius: '8px',
							bgcolor: alpha(metric.accent, theme.palette.mode === 'dark' ? 0.15 : 0.07),
							border: 1,
							borderColor: alpha(metric.accent, theme.palette.mode === 'dark' ? 0.28 : 0.16)
						})}
					>
						<Typography
							sx={{
								fontSize: '0.66rem',
								fontWeight: 700,
								textTransform: 'uppercase',
								letterSpacing: '0.03em',
								color: 'text.secondary'
							}}
						>
							{metric.label}
						</Typography>
						<Typography
							sx={{
								fontSize: '1.15rem',
								fontWeight: 800,
								mt: 0.25,
								fontVariantNumeric: 'tabular-nums',
								color: 'text.primary'
							}}
						>
							{metric.value}
						</Typography>
					</Box>
				))}
			</Box>

			{ratioWarning && (
				<Alert
					severity="warning"
					sx={{ py: 0.4, fontSize: '0.78rem', borderRadius: '6px' }}
				>
					{ratioWarning}
				</Alert>
			)}

			<Stack spacing={1.5}>
				<Stack
					direction="row"
					alignItems="center"
					justifyContent="space-between"
				>
					<Typography sx={{ fontSize: '0.84rem', fontWeight: 700 }}>Ventana y modalidad</Typography>
					<Stack
						direction="row"
						spacing={0.5}
					>
						{[60, 90].map((days) => (
							<Button
								key={days}
								size="small"
								variant="text"
								onClick={() => applyDuration(days)}
								sx={{
									minWidth: 0,
									px: 0.9,
									py: 0.2,
									fontSize: '0.7rem',
									fontWeight: 600,
									textTransform: 'none',
									borderRadius: '5px',
									bgcolor: 'action.hover',
									color: 'text.secondary',
									'&:hover': { bgcolor: 'action.selected', color: 'text.primary' }
								}}
							>
								{`${days}d`}
							</Button>
						))}
					</Stack>
				</Stack>

				<Stack
					direction="row"
					spacing={1.25}
				>
					<TextField
						label="Inicio"
						type="date"
						size="small"
						fullWidth
						value={wizard.plannedStartDate}
						onChange={(e) => wizard.setPlannedStartDate(e.target.value)}
						variant="filled"
						InputLabelProps={{ shrink: true }}
						sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } }}
					/>
					<TextField
						label="Retiro estimado"
						type="date"
						size="small"
						fullWidth
						value={wizard.plannedEndDate}
						onChange={(e) => wizard.setPlannedEndDate(e.target.value)}
						variant="filled"
						InputLabelProps={{ shrink: true }}
						sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } }}
					/>
				</Stack>

				<TextField
					select
					size="small"
					label="Modalidad"
					fullWidth
					value={wizard.serviceType}
					onChange={(e) => wizard.setServiceType(e.target.value as 'single' | 'multi' | 'rotation')}
					variant="filled"
					sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } }}
				>
					<MenuItem value="multi">Colectivo / Multi-Toro</MenuItem>
					<MenuItem value="single">Individual (un reproductor)</MenuItem>
					<MenuItem value="rotation">Rotación periódica</MenuItem>
				</TextField>

				<TextField
					size="small"
					label="Observaciones"
					fullWidth
					multiline
					rows={2}
					value={wizard.observations}
					onChange={(e) => wizard.setObservations(e.target.value)}
					variant="filled"
					placeholder="Ej: Potrero bajo con buena aguada…"
					sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } }}
				/>
			</Stack>

			<Divider />

			{wizard.selectedMaleIds.length === 0 ? (
				<Alert
					severity="info"
					sx={{ fontSize: '0.78rem', py: 0.4, borderRadius: '6px' }}
				>
					Seleccioná al menos un toro para revisar las condiciones del potrero.
				</Alert>
			) : (
				<ServicePlaceSection
					step={place}
					hideChoice
				/>
			)}

			<PostpartumRestNotice
				females={rest.taken}
				restDays={rest.restDays}
				accepted={rest.accepted}
				onAcceptedChange={rest.setAccepted}
			/>
		</Stack>
	);
}
