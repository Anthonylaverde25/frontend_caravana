import { Box, Button } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { waterArea, waterSince, waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import WaterMark from '../waterlogging/WaterMark';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';

interface PaddockWaterFactProps {
	paddock: PaddockOccupancy;
	/** Null without permission. */
	onRequest: ((request: WaterloggingRequest) => void) | null;
}

const linkSx = { p: 0, minWidth: 0, fontSize: '0.8125rem', fontWeight: 500, textTransform: 'none' } as const;
const lineSx = { display: 'block', fontWeight: 400, color: 'text.secondary' } as const;

/** The water of the paddock in its side sheet: today's, what its history or its land say, and what to do. */
export default function PaddockWaterFact({ paddock, onRequest }: PaddockWaterFactProps) {
	const water = paddock.waterlogging;
	const lines = [
		water && waterArea(water, paddock.areaHa),
		water && waterSince(water),
		waterTendencyLabel(paddock)
	].filter((line): line is string => !!line);

	return (
		<>
			{water ? (
				<WaterMark
					paddock={paddock}
					fontSize="0.8125rem"
				/>
			) : (
				'Sin agua'
			)}
			{lines.map((line) => (
				<Box
					key={line}
					component="span"
					sx={lineSx}
				>
					{line}
				</Box>
			))}
			{onRequest && (
				<Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, mt: 0.5 }}>
					{water ? (
						<>
							<Button
								variant="text"
								size="small"
								onClick={() => onRequest({ paddock, step: 'gone', water })}
								sx={linkSx}
							>
								Ya no tiene agua
							</Button>
							<Button
								variant="text"
								size="small"
								onClick={() => onRequest({ paddock, step: 'correct', water })}
								sx={linkSx}
							>
								Corregir
							</Button>
						</>
					) : (
						<Button
							variant="text"
							size="small"
							onClick={() => onRequest({ paddock, step: 'mark' })}
							sx={linkSx}
						>
							Marcar anegado
						</Button>
					)}
				</Box>
			)}
		</>
	);
}
