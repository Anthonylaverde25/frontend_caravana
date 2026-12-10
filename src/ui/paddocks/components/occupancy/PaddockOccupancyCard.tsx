import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import ServiceIncidentCard from '@/ui/gestation/components/service-incidents/ServiceIncidentCard';
import PaddockServiceLine from './PaddockServiceLine';

interface PaddockOccupancyCardProps {
	paddock: PaddockOccupancy;
	canMove: boolean;
	onRotate: (p: PaddockOccupancy) => void;
	onMoveBatch: (batchId: number, batchName: string, p: PaddockOccupancy) => void;
	/** «Soltar toros» (P12): null when the user cannot start a service. */
	onReleaseBulls: ((batch: { id: number; name: string }) => void) | null;
}

// No weighing yet is "no figure", never "0 kg".
const kg = (value: number | null) => (!value ? null : `${Math.round(value).toLocaleString('es-AR')} kg`);

/** A paddock today: its batches with heads and days, or how long it rests. */
export default function PaddockOccupancyCard({
	paddock,
	canMove,
	onRotate,
	onMoveBatch,
	onReleaseBulls
}: PaddockOccupancyCardProps) {
	const facts = [
		formatHa(paddock.areaHa),
		paddock.isOccupied ? `${paddock.heads.toLocaleString('es-AR')} cab.` : null,
		paddock.isOccupied ? kg(paddock.totalKg) : null,
		paddock.headsPerHa !== null ? `${paddock.headsPerHa} cab/ha` : null
	].filter(Boolean);

	return (
		<Box sx={{ border: 1, borderColor: 'divider', borderRadius: '8px', p: 2, bgcolor: 'background.paper' }}>
			<Stack
				direction="row"
				alignItems="center"
				justifyContent="space-between"
				spacing={1}
			>
				<Box sx={{ minWidth: 0 }}>
					<Typography
						noWrap
						sx={{ fontSize: '0.95rem', fontWeight: 700 }}
					>
						{paddock.name}
						{paddock.kind === 'PEN' && (
							<Chip
								label="Corral"
								size="small"
								sx={{ ml: 1, height: 20, fontSize: '0.68rem' }}
							/>
						)}
					</Typography>
					<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
						{facts.join(' · ') || '—'}
					</Typography>
				</Box>
				<Chip
					size="small"
					color={paddock.isOccupied ? 'primary' : 'default'}
					variant="outlined"
					label={
						paddock.isOccupied
							? `Ocupado · ${sinceLabel(paddock.daysOccupied ?? 0)}`
							: paddock.daysResting !== null
								? `Descansa · ${sinceLabel(paddock.daysResting)}`
								: 'Sin uso registrado'
					}
					sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}
				/>
			</Stack>

			{paddock.batches.length > 0 && (
				<Stack
					spacing={0.5}
					sx={{ mt: 1.5 }}
				>
					{paddock.batches.map((b) => (
						<Stack
							key={b.id}
							direction="row"
							alignItems="center"
							justifyContent="space-between"
							spacing={1}
						>
							<Typography
								noWrap
								sx={{ fontSize: '0.82rem' }}
							>
								{`${b.name} · ${b.heads} cab.`}
								<Typography
									component="span"
									sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
								>{` · ${sinceLabel(b.days ?? 0)}`}</Typography>
							</Typography>
							{canMove && (
								<Button
									size="small"
									variant="text"
									onClick={() => onMoveBatch(b.id, b.name, paddock)}
									sx={{ textTransform: 'none', fontWeight: 600, minWidth: 0 }}
								>
									Mover
								</Button>
							)}
						</Stack>
					))}
				</Stack>
			)}

			{/* Bulls and females together with no service: decided here (P13/P16). */}
			{paddock.openIncidents.length > 0 && (
				<Stack
					spacing={1}
					sx={{ mt: 1.5 }}
				>
					{paddock.openIncidents.map((incident) => (
						<ServiceIncidentCard
							key={incident.id}
							incident={incident}
							readOnly={!canMove}
						/>
					))}
				</Stack>
			)}

			<PaddockServiceLine
				paddock={paddock}
				canRelease={onReleaseBulls !== null}
				onRelease={(b) => onReleaseBulls?.(b)}
			/>

			{canMove && paddock.batches.length > 0 && (
				<Button
					size="small"
					variant="outlined"
					onClick={() => onRotate(paddock)}
					sx={{ mt: 1.5, textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
				>
					{paddock.batches.length > 1 ? 'Rotar potrero completo' : 'Rotar'}
				</Button>
			)}
		</Box>
	);
}
