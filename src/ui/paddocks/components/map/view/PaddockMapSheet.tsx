import { useEffect, useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, PADDOCK_KIND_LABEL } from '@/core/paddocks/domain/rules/paddockRules';
import PaddockDetailMovements from '../../occupancy/PaddockDetailMovements';
import PaddockHeaderMenu, { type PaddockHeaderMenuItem } from '../../occupancy/PaddockHeaderMenu';
import SectionTabs from '../../shared/SectionTabs';
import type { MovableBatch } from '../move/usePaddocksMapMove';
import MapPanelHeader from './MapPanelHeader';
import PaddockMapSheetSummary from './PaddockMapSheetSummary';
import PaddockMapTags from './PaddockMapTags';
import PaddockRestBand from './PaddockRestBand';

type SheetTab = 'summary' | 'moves';

interface PaddockMapSheetProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	drawnBy: string | null;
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

function subtitleOf(paddock: Paddock, occupancy: PaddockOccupancy | null): string {
	const place = formatHa(paddock.areaHa) ?? PADDOCK_KIND_LABEL[paddock.kind];

	if (!occupancy) return place;

	if (!occupancy.isOccupied) return `${place} · Vacío`;

	const { heads, batches } = occupancy;

	return `${place} · ${heads.toLocaleString('es-AR')} ${heads === 1 ? 'cabeza' : 'cabezas'} en ${batches.length} ${batches.length === 1 ? 'lote' : 'lotes'}`;
}

/** The chosen paddock beside the map: its state, one fact under the other, and what can be done. */
export default function PaddockMapSheet({
	paddock,
	occupancy,
	drawnBy,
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
			<MapPanelHeader
				title={paddock.name}
				detail={subtitleOf(paddock, occupancy)}
				closeLabel="Cerrar ficha"
				onClose={onClose}
			/>
			<Box sx={{ px: 2.5, pb: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
				{occupancy ? (
					<>
						<PaddockRestBand paddock={occupancy} />
						<PaddockMapTags paddock={occupancy} />
					</>
				) : (
					<Chip
						size="small"
						variant="outlined"
						label="Archivado"
						sx={{ alignSelf: 'flex-start' }}
					/>
				)}
			</Box>
			<SectionTabs<SheetTab>
				value={tab}
				label={`Ficha de ${paddock.name}`}
				inset={2.5}
				tabs={[
					{ key: 'summary', label: 'Resumen' },
					{ key: 'moves', label: 'Movimientos' }
				]}
				onChange={setTab}
			/>
			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
				{tab === 'summary' ? (
					<PaddockMapSheetSummary
						paddock={paddock}
						occupancy={occupancy}
						drawnBy={drawnBy}
						firstReady={firstReady}
						canEditArea={canEditArea}
						onMove={onMove}
					/>
				) : (
					<Box sx={{ pt: 1 }}>
						<PaddockDetailMovements paddockId={paddock.id} />
					</Box>
				)}
			</Box>
			{occupancy && (
				<Box sx={{ display: 'flex', gap: 1, px: 2.5, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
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
