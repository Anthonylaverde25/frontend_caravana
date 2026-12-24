import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { MONTHS, waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import ProfileSection from './ProfileSection';

/** «Antecedentes de anegamiento»: how often, how long and how much; without any, what its land says. */
export default function PaddockWaterPast({ paddock }: { paddock: PaddockOccupancy }) {
	const { data: waterloggings = [] } = usePaddockWaterloggings(paddock.id);
	const tendency = paddock.waterloggingTendency;
	const [year, month] = (tendency?.firstOn ?? '').split('-').map(Number);
	const widest = Math.max(
		0,
		...waterloggings.map(({ extent, areaHa }) => Number((extent === 'TOTAL' ? paddock.areaHa : areaHa) ?? 0))
	);
	const facts = [
		{ label: `Veces, desde ${MONTHS[month - 1]} de ${year}`, value: String(tendency?.times ?? 0) },
		tendency?.averageDays != null && { label: 'Duración promedio', value: daysLabel(tendency.averageDays) },
		widest > 0 && { label: 'Lo máximo que se anegó', value: formatHa(String(widest)) }
	].filter(Boolean);

	return (
		<ProfileSection title="Antecedentes de anegamiento">
			{tendency?.firstOn ? (
				facts.map(({ label, value }) => (
					<Box
						key={label}
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							gap: 2,
							minHeight: 32,
							fontSize: '0.875rem',
							fontVariantNumeric: 'tabular-nums'
						}}
					>
						<Box
							component="span"
							sx={{ color: 'text.secondary' }}
						>
							{label}
						</Box>
						{value}
					</Box>
				))
			) : (
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{waterTendencyLabel(paddock) ?? 'Sin anegamientos cargados.'}
				</Typography>
			)}
		</ProfileSection>
	);
}
