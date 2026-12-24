import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { waterTableTrend } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { usePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import { useIsPhone } from '@/hooks/useIsPhone';
import ProfileSection from './ProfileSection';
import SegmentedFilter from './SegmentedFilter';
import TextAction from './TextAction';
import { defaultPeriod, WATER_PERIOD_LABEL, waterChart, waterPeriods, type WaterPeriod } from './waterChartModel';
import WaterCrossSection from './WaterCrossSection';

/** With fewer there is no movement to draw: the cards already tell them. */
const MIN_READINGS = 3;

interface PaddockWaterChartProps {
	paddock: PaddockOccupancy;
	/** In the summary: leads to the records, and the history in words goes with it. */
	onShowHistory?: () => void;
}

/** «Evolución del agua»: the water table drawn as a cut of the land, the water over it and what was sown meanwhile. */
export default function PaddockWaterChart({ paddock, onShowHistory }: PaddockWaterChartProps) {
	const { data: readings = [], isLoading } = usePaddockWaterTable(paddock.id);
	const { data: waterloggings = [] } = usePaddockWaterloggings(paddock.id);
	const { data: covers = [] } = usePaddockCovers(paddock.id);
	const [chosen, setChosen] = useState<WaterPeriod | null>(null);
	const narrow = useIsPhone();
	const told = onShowHistory ? waterTendencyLabel(paddock) : null;

	if (readings.length < MIN_READINGS) {
		if (isLoading || (onShowHistory && !told)) return null;

		return (
			<ProfileSection title="Evolución del agua">
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{told ?? `Con ${MIN_READINGS} mediciones de napa se ve acá cómo sube y baja.`}
				</Typography>
			</ProfileSection>
		);
	}

	const records = { readings, waterloggings, covers, paddockHa: paddock.areaHa, todayIso: todayIso() };
	const periods = waterPeriods(records);
	const period = chosen ?? defaultPeriod(records);

	return (
		<ProfileSection
			title="Evolución del agua"
			note={waterTableTrend(readings)}
			actions={
				periods.length > 1 && (
					<SegmentedFilter<WaterPeriod>
						label="Período"
						value={period}
						options={periods.map((value) => ({ value, label: WATER_PERIOD_LABEL[value] }))}
						onChange={setChosen}
					/>
				)
			}
		>
			<WaterCrossSection
				chart={waterChart(period, records, narrow)}
				narrow={narrow}
			/>
			{onShowHistory && (
				<Box
					sx={{
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'space-between',
						columnGap: 2,
						rowGap: 0.5,
						mt: 1
					}}
				>
					<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{told}</Typography>
					<TextAction onClick={onShowHistory}>Ver los registros</TextAction>
				</Box>
			)}
		</ProfileSection>
	);
}
