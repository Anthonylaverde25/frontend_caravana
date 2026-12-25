import { useState } from 'react';
import { useNavigate } from 'react-router';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { herdBatchPath } from '../../../utils/herdFormat';
import { useOriginState } from '@/hooks/useBackUrl';

interface HerdBatchRowActionsProps {
	batch: Batch;
	onAddCaravans: () => void;
	onWeighBatch: () => void;
	onConsume: () => void;
	onTagCalves: () => void;
}

const iconButtonSx = { width: 30, height: 30, minWidth: 30, minHeight: 30, p: 0, borderRadius: '6px' } as const;

/**
 * The work on a batch as a whole: weighing and adding caravans; the rest in the ⋮ menu. Its paddock
 * and its service have their own columns.
 */
export function HerdBatchRowActions({
	batch,
	onAddCaravans,
	onWeighBatch,
	onConsume,
	onTagCalves
}: HerdBatchRowActionsProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

	const go = (path: string) => {
		setMenuAnchor(null);
		navigate(path, { state: origin });
	};

	return (
		<Stack
			role="group"
			aria-label="Acciones del lote"
			direction="row"
			spacing={0.5}
			alignItems="center"
			sx={{ flexShrink: 0 }}
		>
			{/* Never disabled by head count: that count is a snapshot the weighing itself refreshes. */}
			<Tooltip title="Pesar lote">
				<IconButton
					aria-label="Pesar lote"
					onClick={onWeighBatch}
					sx={iconButtonSx}
				>
					<FuseSvgIcon size={18}>heroicons-outline:scale</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Tooltip title="Añadir caravanas">
				<IconButton
					aria-label="Añadir caravanas"
					onClick={onAddCaravans}
					sx={iconButtonSx}
				>
					<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>
				</IconButton>
			</Tooltip>

			<Tooltip title="Más acciones">
				<IconButton
					aria-label="Más acciones"
					aria-haspopup="menu"
					aria-expanded={menuAnchor !== null}
					onClick={(event) => setMenuAnchor(event.currentTarget)}
					sx={{ ...iconButtonSx, bgcolor: menuAnchor ? 'action.selected' : 'transparent' }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Menu
				anchorEl={menuAnchor}
				open={menuAnchor !== null}
				onClose={() => setMenuAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { width: 240, borderRadius: '10px', mt: 0.5 } } }}
			>
				<MenuItem onClick={() => go(herdBatchPath(batch.id))}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>Abrir lote</ListItemText>
				</MenuItem>
				{batch.untagged_calf_count > 0 && (
					<MenuItem
						onClick={() => {
							setMenuAnchor(null);
							onTagCalves();
						}}
					>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:tag</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>
							{`Caravanear crías (${batch.untagged_calf_count})`}
						</ListItemText>
					</MenuItem>
				)}
				<MenuItem
					onClick={() => {
						setMenuAnchor(null);
						onConsume();
					}}
				>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:beaker</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>Registrar consumo</ListItemText>
				</MenuItem>
				<MenuItem onClick={() => go(`/herd/batches/${batch.id}/bulk-weight`)}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:table-cells</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>Pesaje por caravana</ListItemText>
				</MenuItem>
				<MenuItem onClick={() => go(`/herd/batches/${batch.id}/weight-sheet`)}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:printer</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>
						Planilla de control de peso
					</ListItemText>
				</MenuItem>
			</Menu>
		</Stack>
	);
}

export default HerdBatchRowActions;
