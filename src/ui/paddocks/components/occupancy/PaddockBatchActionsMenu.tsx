import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupant, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { herdBatchPath } from '@/ui/herd/utils/herdFormat';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { useOriginState } from '@/hooks/useBackUrl';

interface PaddockBatchActionsMenuProps {
	occupant: PaddockOccupant;
	paddock: PaddockOccupancy;
	batch?: Batch;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
	/** Off where the batch name is already the link to its page. */
	showOpen?: boolean;
}

/**
 * Minimalist, borderless action bar for a batch inside a paddock card:
 * quick «Mover» and «Abrir lote» triggers plus an overflow menu with all Hacienda Propia batch actions.
 */
export default function PaddockBatchActionsMenu({
	occupant,
	paddock,
	batch,
	canMove,
	canStartService,
	actions,
	showOpen = true
}: PaddockBatchActionsMenuProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

	const showStartService = Boolean(canStartService && !paddock.service && batch?.canStartService());

	const runAndClose = (callback: () => void) => {
		setMenuAnchor(null);
		callback();
	};

	const openMove = () =>
		actions.move({
			id: occupant.id,
			name: occupant.name,
			currentPaddock: {
				id: paddock.id,
				name: paddock.name,
				kind: paddock.kind,
				since: occupant.since
			}
		});

	return (
		<Stack
			direction="row"
			spacing={0.5}
			alignItems="center"
			sx={{ flexShrink: 0 }}
		>
			{canMove && (
				<Button
					size="small"
					variant="text"
					onClick={openMove}
					sx={{
						height: 30,
						px: 1.1,
						borderRadius: '6px',
						textTransform: 'none',
						fontSize: '0.78rem',
						fontWeight: 600,
						color: 'text.secondary',
						'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
					}}
				>
					Mover
				</Button>
			)}
			{showOpen && (
				<Button
					size="small"
					variant="text"
					onClick={() => navigate(herdBatchPath(occupant.id), { state: origin })}
					endIcon={<FuseSvgIcon size={13}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>}
					sx={(theme) => ({
						height: 30,
						px: 1.25,
						borderRadius: '6px',
						textTransform: 'none',
						fontSize: '0.78rem',
						fontWeight: 600,
						color: 'primary.main',
						bgcolor: alpha(theme.palette.primary.main, 0.06),
						'&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.13) }
					})}
				>
					Abrir lote
				</Button>
			)}
			<Tooltip title="Acciones del lote">
				<IconButton
					size="small"
					aria-label={`Acciones de ${occupant.name}`}
					aria-haspopup="menu"
					aria-expanded={menuAnchor !== null}
					onClick={(e) => setMenuAnchor(e.currentTarget)}
					sx={{
						width: 30,
						height: 30,
						borderRadius: '6px',
						color: 'text.secondary',
						bgcolor: menuAnchor ? 'action.selected' : 'transparent',
						'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
					}}
				>
					<FuseSvgIcon size={17}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Tooltip>

			<Menu
				anchorEl={menuAnchor}
				open={menuAnchor !== null}
				onClose={() => setMenuAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { width: 236, borderRadius: '10px', mt: 0.5 } } }}
			>
				{batch && (
					<MenuItem onClick={() => runAndClose(() => actions.weigh(batch.id))}>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:scale</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>Pesar lote</ListItemText>
					</MenuItem>
				)}
				{batch && (
					<MenuItem onClick={() => runAndClose(() => actions.addCaravans(batch.id))}>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>Añadir caravanas</ListItemText>
					</MenuItem>
				)}
				{showStartService && batch && (
					<MenuItem
						onClick={() => runAndClose(() => actions.startService({ id: batch.id, name: batch.name }))}
					>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:heart</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>Iniciar servicio</ListItemText>
					</MenuItem>
				)}
				{batch && batch.untagged_calf_count > 0 && (
					<MenuItem onClick={() => runAndClose(() => actions.tagCalves(batch.id))}>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:tag</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>
							{`Caravanear crías (${batch.untagged_calf_count})`}
						</ListItemText>
					</MenuItem>
				)}
				{batch && (
					<MenuItem onClick={() => runAndClose(() => actions.consume(batch.id))}>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:beaker</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>Registrar consumo</ListItemText>
					</MenuItem>
				)}
				{batch && <Divider sx={{ my: 0.5 }} />}
				<MenuItem onClick={() => runAndClose(() => navigate(`/herd/batches/${occupant.id}/bulk-weight`))}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:table-cells</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>Pesaje por caravana</ListItemText>
				</MenuItem>
				<MenuItem onClick={() => runAndClose(() => navigate(`/herd/batches/${occupant.id}/weight-sheet`))}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:printer</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>
						Planilla de control de peso
					</ListItemText>
				</MenuItem>
			</Menu>
		</Stack>
	);
}
