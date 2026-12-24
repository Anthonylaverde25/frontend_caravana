import { useState } from 'react';
import { Box } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { salinityLabel, waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import RecordMeasureDialog, { type WaterTableMeasure } from '../water-table/RecordMeasureDialog';
import TextAction from './TextAction';

interface PaddockWaterTableFactProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
}

/** The last reading of the water table in the side sheet of the paddock, with the ways to record a depth or a salinity. */
export default function PaddockWaterTableFact({ paddock, canWrite }: PaddockWaterTableFactProps) {
	const [measuring, setMeasuring] = useState<WaterTableMeasure | null>(null);
	const last = paddock.waterTable;
	const change = last && waterTableChange(last);

	return (
		<>
			{last ? waterTableLabel(last) : 'Profundidad sin medir'}
			{last && (
				<Box
					component="span"
					sx={{ fontWeight: 400, color: 'text.secondary' }}
				>
					{` · ${formatDate(last.measuredOn)}`}
				</Box>
			)}
			{change && (
				<Box
					component="span"
					sx={{ display: 'block', fontWeight: 400, color: 'text.secondary' }}
				>
					{`${change} desde el ${formatDate(last.previousMeasuredOn)}`}
				</Box>
			)}
			{paddock.waterTableSalinity && (
				<Box
					component="span"
					sx={{ display: 'block', fontWeight: 400, color: 'text.secondary' }}
				>
					{salinityLabel(paddock.waterTableSalinity)}
				</Box>
			)}
			{canWrite && (
				<Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, mt: 0.5 }}>
					<TextAction onClick={() => setMeasuring('depth')}>Registrar napa</TextAction>
					<TextAction onClick={() => setMeasuring('salinity')}>Registrar salinidad</TextAction>
				</Box>
			)}
			<RecordMeasureDialog
				paddock={paddock}
				measure={measuring}
				onClose={() => setMeasuring(null)}
			/>
		</>
	);
}
