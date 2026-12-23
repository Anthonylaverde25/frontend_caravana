import { useState } from 'react';
import { Box, Button } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { salinityLabel, waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import WaterTableDialog from '../water-table/WaterTableDialog';

interface PaddockWaterTableFactProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
}

/** The last reading of the water table in the side sheet of the paddock, with «Registrar napa». */
export default function PaddockWaterTableFact({ paddock, canWrite }: PaddockWaterTableFactProps) {
	const [recording, setRecording] = useState(false);
	const last = paddock.waterTable;
	const change = last && waterTableChange(last);

	return (
		<>
			{last ? waterTableLabel(last) : 'Sin medir'}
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
				<Button
					variant="text"
					size="small"
					onClick={() => setRecording(true)}
					sx={{
						display: 'block',
						mt: 0.5,
						p: 0,
						minWidth: 0,
						fontSize: '0.8125rem',
						fontWeight: 500,
						textTransform: 'none'
					}}
				>
					Registrar napa
				</Button>
			)}
			{recording && (
				<WaterTableDialog
					paddock={paddock}
					reading={null}
					onClose={() => setRecording(false)}
				/>
			)}
		</>
	);
}
