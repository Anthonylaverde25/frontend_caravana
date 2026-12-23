import { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockHeaderMenu, { type PaddockHeaderMenuItem } from '../../occupancy/PaddockHeaderMenu';
import SectionTabs from '../../shared/SectionTabs';
import type { MovableBatch } from '../move/usePaddocksMapMove';
import PaddockMapHero from './PaddockMapHero';
import PaddockMapMovements from './PaddockMapMovements';
import PaddockMapSheetDetails from './PaddockMapSheetDetails';
import PaddockMapSheetSummary from './PaddockMapSheetSummary';

type SheetTab = 'summary' | 'details' | 'moves';

interface PaddockMapSheetProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	boundary: PaddockBoundary | null;
	firstReady: string | null;
	canEditArea: boolean;
	/** «Registrar»: what can be done in this paddock. */
	registerItems: PaddockHeaderMenuItem[];
	onMove: ((batch: MovableBatch) => void) | null;
	onOpenProfile: () => void;
	onClose: () => void;
}

const buttonSx = {
	minHeight: 44,
	borderRadius: '8px',
	textTransform: 'none',
	fontWeight: 600,
	boxShadow: 'none'
} as const;

/** The chosen paddock beside the map: its state and figures, what is inside, and what can be done. */
export default function PaddockMapSheet({
	paddock,
	occupancy,
	boundary,
	firstReady,
	canEditArea,
	registerItems,
	onMove,
	onOpenProfile,
	onClose
}: PaddockMapSheetProps) {
	const [tab, setTab] = useState<SheetTab>('summary');

	useEffect(() => setTab('summary'), [paddock.id]);

	return (
		<>
			<PaddockMapHero
				paddock={paddock}
				occupancy={occupancy}
				boundary={boundary}
				firstReady={firstReady}
				onClose={onClose}
			/>
			<Box sx={{ pt: 0.5 }}>
				<SectionTabs<SheetTab>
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
			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
				{tab === 'summary' && (
					<PaddockMapSheetSummary
						key={paddock.id}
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
			{occupancy && (
				<Box sx={{ display: 'flex', gap: 1, px: 3, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
					<PaddockHeaderMenu
						label="Registrar"
						icon="heroicons-outline:plus"
						items={registerItems}
						renderTrigger={(trigger) => (
							<Button
								{...trigger}
								variant="contained"
								startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
								sx={{ ...buttonSx, flex: 1, bgcolor: 'primary.main' }}
							>
								Registrar
							</Button>
						)}
					/>
					<Button
						variant="outlined"
						color="inherit"
						onClick={onOpenProfile}
						sx={{ ...buttonSx, flex: registerItems.length === 0 ? 1 : '0 0 auto', borderColor: 'divider' }}
					>
						Ver perfil
					</Button>
				</Box>
			)}
		</>
	);
}
