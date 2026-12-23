import { useState } from 'react';
import { Box } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { waterArea, waterLabel, waterSince } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { salinityLabel, waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import HerdFigureGrid, { type HerdFigure } from '@/ui/herd/components/detail/summary/HerdFigureGrid';
import WaterTableDialog from '../water-table/WaterTableDialog';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import { occupiedFigures, restFigure, weighedHeads } from './paddockProfileModel';
import TextAction from './TextAction';

interface PaddockFiguresProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	/** Null without permission. */
	onWeigh: (() => void) | null;
	onRecordWater: ((request: WaterloggingRequest) => void) | null;
}

/** The figures at the top: the animals while there are any, the state of the land while there are none. */
export default function PaddockFigures({ paddock, canWrite, onWeigh, onRecordWater }: PaddockFiguresProps) {
	const [recordingDepth, setRecordingDepth] = useState(false);
	const { waterlogging: water, waterTable: depth, waterTableSalinity: salinity } = paddock;

	const occupied = (): HerdFigure[] => {
		const { heads, weighed } = weighedHeads(paddock);

		return occupiedFigures(paddock).map(({ key, ...figure }) =>
			key === 'kg' && onWeigh && weighed < heads
				? { ...figure, footer: <TextAction onClick={onWeigh}>Pesar potrero</TextAction> }
				: figure
		);
	};

	const free = (): HerdFigure[] => [
		restFigure(paddock),
		...(water
			? [
					{
						label: waterLabel(water),
						value:
							water.extent === 'TOTAL'
								? (formatHa(paddock.areaHa) ?? 'Todo el potrero')
								: (waterArea(water, paddock.areaHa)?.replace(' con agua', '') ?? 'Una parte'),
						muted: water.extent === 'TOTAL' ? !paddock.areaHa : !water.areaHa,
						hint: waterSince(water),
						footer: onRecordWater && (
							<Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2 }}>
								<TextAction onClick={() => onRecordWater({ paddock, step: 'gone', water })}>
									Ya no tiene agua
								</TextAction>
								<TextAction onClick={() => onRecordWater({ paddock, step: 'correct', water })}>
									Corregir
								</TextAction>
							</Box>
						)
					}
				]
			: []),
		...(depth || salinity
			? [
					{
						label: 'Napa',
						value: depth ? waterTableLabel(depth) : 'Profundidad sin medir',
						muted: !depth,
						hint: depth
							? [waterTableChange(depth), formatDate(depth.measuredOn)].filter(Boolean).join(' · ')
							: '',
						footer: (
							<>
								{salinity && (
									<Box
										component="span"
										sx={{ display: 'block', fontSize: '0.75rem', color: 'text.secondary' }}
									>
										{salinityLabel(salinity)}
									</Box>
								)}
								{canWrite && (
									<TextAction onClick={() => setRecordingDepth(true)}>Registrar napa</TextAction>
								)}
							</>
						)
					}
				]
			: [])
	];

	return (
		<>
			<HerdFigureGrid figures={paddock.isOccupied ? occupied() : free()} />
			{recordingDepth && (
				<WaterTableDialog
					paddock={paddock}
					reading={null}
					onClose={() => setRecordingDepth(false)}
				/>
			)}
		</>
	);
}
