import type { ReactNode } from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import PaddockHeaderMenu from '../occupancy/PaddockHeaderMenu';
import MapLayerSwitch from './view/MapLayerSwitch';
import type { PaddockMapLayer } from './view/paddockPaint';

export type PaddocksMapMode = 'view' | 'edit';

interface PaddocksMapHeaderProps {
	mode: PaddocksMapMode;
	onModeChange: (mode: PaddocksMapMode) => void;
	/** Drawing is a catalog change: only with settings.livestock.write (MP2). */
	canEdit: boolean;
	/** What is on the map, in one line. */
	summary: string;
	labels: boolean;
	onLabelsChange: (labels: boolean) => void;
	layer: PaddockMapLayer;
	onLayerChange: (layer: PaddockMapLayer) => void;
	/** Null when the user may not move batches. */
	onMoveBatch: (() => void) | null;
	/** Before the title: the switch between the home views, when the map is the whole page. */
	leading?: ReactNode;
	/** «Lista | Mapa» of the screen that holds the map. */
	layoutToggle: ReactNode;
}

/** The single row above the map: what it shows on the left, every control together on the right. */
export default function PaddocksMapHeader({
	mode,
	onModeChange,
	canEdit,
	summary,
	labels,
	onLabelsChange,
	layer,
	onLayerChange,
	onMoveBatch,
	leading,
	layoutToggle
}: PaddocksMapHeaderProps) {
	const editing = mode === 'edit';
	const menuItems = [
		...(canEdit && !editing
			? [
					{
						label: 'Editar contornos',
						detail: 'Dibujar o corregir los potreros',
						icon: 'heroicons-outline:pencil-square',
						onSelect: () => onModeChange('edit')
					}
				]
			: []),
		{
			label: labels ? 'Ocultar rutas y nombres' : 'Mostrar rutas y nombres',
			icon: labels ? 'heroicons-outline:eye-slash' : 'heroicons-outline:eye',
			onSelect: () => onLabelsChange(!labels)
		}
	];

	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				columnGap: 2,
				rowGap: 1,
				px: 2,
				py: 1,
				flexShrink: 0,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper'
			}}
		>
			{leading}
			<Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
				<Typography
					component="h1"
					sx={{ fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.3 }}
				>
					{editing ? 'Editar contornos' : 'Potreros'}
				</Typography>
				<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{summary}</Typography>
			</Box>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					justifyContent: { sm: 'flex-end' },
					gap: 1
				}}
			>
				{!editing && (
					<>
						<MapLayerSwitch
							value={layer}
							onChange={onLayerChange}
							inline
							withUse
						/>
						{layoutToggle}
					</>
				)}
				<PaddockHeaderMenu
					label="Opciones del mapa"
					icon="heroicons-outline:ellipsis-horizontal"
					items={menuItems}
					renderTrigger={(trigger) => (
						<IconButton
							{...trigger}
							aria-label="Opciones del mapa"
							sx={{ width: 36, height: 36, borderRadius: '8px', border: 1, borderColor: 'divider' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:ellipsis-horizontal</FuseSvgIcon>
						</IconButton>
					)}
				/>
				{(editing || onMoveBatch) && (
					<Button
						variant="contained"
						onClick={editing ? () => onModeChange('view') : (onMoveBatch ?? undefined)}
						startIcon={
							editing ? undefined : (
								<FuseSvgIcon size={18}>heroicons-outline:arrows-right-left</FuseSvgIcon>
							)
						}
						sx={{
							minHeight: 36,
							borderRadius: '8px',
							bgcolor: 'primary.main',
							textTransform: 'none',
							fontWeight: 600,
							boxShadow: 'none'
						}}
					>
						{editing ? 'Terminar edición' : 'Mover lote'}
					</Button>
				)}
			</Box>
		</Box>
	);
}
