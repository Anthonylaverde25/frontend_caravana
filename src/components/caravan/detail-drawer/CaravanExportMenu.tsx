import { useState } from 'react';
import {
	CircularProgress,
	Divider,
	IconButton,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	Tooltip
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { DatasheetExportFormat } from '@/core/caravans/domain/entities/CaravanDatasheet';

interface CaravanExportMenuProps {
	disabled?: boolean;
	isExporting: boolean;
	exportingFormat: DatasheetExportFormat | null;
	onExport: (format: DatasheetExportFormat) => void;
}

const triggerSx = {
	width: 36,
	height: 36,
	borderRadius: '6px',
	border: 1,
	borderColor: 'divider',
	color: 'text.secondary'
} as const;

/**
 * Compact export/print menu for the animal technical datasheet, aligned with CaravanDrawerActions tokens.
 */
export function CaravanExportMenu({
	disabled = false,
	isExporting,
	exportingFormat,
	onExport
}: CaravanExportMenuProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	const handleSelect = (format: DatasheetExportFormat) => () => {
		setAnchor(null);
		onExport(format);
	};

	return (
		<>
			<Tooltip title={isExporting ? 'Generando ficha técnica...' : 'Exportar o imprimir ficha técnica'}>
				<span>
					<IconButton
						onClick={(event) => setAnchor(event.currentTarget)}
						disabled={disabled || isExporting}
						aria-label="Exportar ficha técnica"
						aria-haspopup="menu"
						aria-expanded={anchor ? 'true' : undefined}
						sx={{ ...triggerSx, bgcolor: anchor ? 'action.hover' : undefined }}
					>
						{isExporting ? (
							<CircularProgress size={16} />
						) : (
							<FuseSvgIcon size={18}>heroicons-outline:arrow-down-tray</FuseSvgIcon>
						)}
					</IconButton>
				</span>
			</Tooltip>
			<Menu
				anchorEl={anchor}
				open={Boolean(anchor)}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { minWidth: 210 } } }}
			>
				<MenuItem
					onClick={handleSelect('pdf')}
					disabled={isExporting}
				>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:document-arrow-down</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>{exportingFormat === 'pdf' ? 'Generando PDF...' : 'Descargar PDF'}</ListItemText>
				</MenuItem>
				<MenuItem
					onClick={handleSelect('csv')}
					disabled={isExporting}
				>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:table-cells</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>{exportingFormat === 'csv' ? 'Exportando CSV...' : 'Exportar CSV'}</ListItemText>
				</MenuItem>
				<Divider />
				<MenuItem
					onClick={handleSelect('print')}
					disabled={isExporting}
				>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>
						{exportingFormat === 'print' ? 'Preparando impresión...' : 'Imprimir ficha'}
					</ListItemText>
				</MenuItem>
			</Menu>
		</>
	);
}

export default CaravanExportMenu;
