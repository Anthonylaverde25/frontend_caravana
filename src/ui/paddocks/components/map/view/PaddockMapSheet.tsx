import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import DrawerTabs from '@/components/detail-drawer/DrawerTabs';
import type { MovableBatch } from '../move/usePaddocksMapMove';
import PaddockMapHero from './PaddockMapHero';
import PaddockMapMovements from './PaddockMapMovements';
import PaddockMapSheetActions, { type PaddockMapSheetActionsProps } from './PaddockMapSheetActions';
import PaddockMapSheetDetails from './PaddockMapSheetDetails';
import PaddockMapSheetSummary from './PaddockMapSheetSummary';

type SheetTab = 'summary' | 'details' | 'moves';

interface PaddockMapSheetProps extends PaddockMapSheetActionsProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	boundary: PaddockBoundary | null;
	firstReady: string | null;
	canEditArea: boolean;
	onMove: ((batch: MovableBatch) => void) | null;
	onClose: () => void;
}

/** The chosen paddock beside the map: its state and figures, what is inside, and what can be done. */
export default function PaddockMapSheet({
	paddock,
	occupancy,
	boundary,
	firstReady,
	canEditArea,
	addItems,
	moreItems,
	onMove,
	onRotate,
	onOpenProfile,
	onClose
}: PaddockMapSheetProps) {
	const [tab, setTab] = useState<SheetTab>('summary');

	useEffect(() => setTab('summary'), [paddock.id]);

	return (
		<>
			{/* On a narrow screen the header alone would fill the sheet: everything above the buttons scrolls. */}
			<Box
				key={paddock.id}
				sx={{
					display: 'flex',
					flexDirection: 'column',
					flex: 1,
					minHeight: 0,
					overflowY: { xs: 'auto', md: 'hidden' },
					'& > *': { flexShrink: { xs: 0, md: 'initial' } }
				}}
			>
				<PaddockMapHero
					paddock={paddock}
					occupancy={occupancy}
					boundary={boundary}
					firstReady={firstReady}
					onClose={onClose}
				/>
				<Box sx={{ pt: 0.5 }}>
					<DrawerTabs<SheetTab>
						value={tab}
						label={`Ficha de ${paddock.name}`}
						inset={3}
						tabs={[
							{ key: 'summary', label: 'Resumen' },
							{ key: 'details', label: 'Detalles' },
							{ key: 'moves', label: 'Movimientos' }
						]}
						onChange={setTab}
					/>
				</Box>
				<Box sx={{ flex: { xs: 'none', md: 1 }, minHeight: 0, overflowY: { md: 'auto' } }}>
					{tab === 'summary' && (
						<PaddockMapSheetSummary
							occupancy={occupancy}
							onMove={onMove}
						/>
					)}
					{tab === 'details' && (
						<PaddockMapSheetDetails
							paddock={paddock}
							occupancy={occupancy}
							drawnBy={boundary?.drawnBy ?? null}
							canEditArea={canEditArea}
						/>
					)}
					{tab === 'moves' && (
						<Box sx={{ px: 3, py: 2 }}>
							<PaddockMapMovements paddockId={paddock.id} />
						</Box>
					)}
				</Box>
			</Box>
			{occupancy && (
				<PaddockMapSheetActions
					addItems={addItems}
					moreItems={moreItems}
					onRotate={onRotate}
					onOpenProfile={onOpenProfile}
				/>
			)}
		</>
	);
}
