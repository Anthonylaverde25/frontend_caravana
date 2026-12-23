import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';
import { herdBatchPath, SERVICE_COLOR } from '../../../utils/herdFormat';
import { sheetBreedingButtonSx, sheetButtonSx } from '../navigatorFormat';
import type { HerdNavigatorActions } from '../../../hooks/useHerdNavigatorActions';
import { useOriginState } from '@/hooks/useBackUrl';

interface BatchSheetActionsProps {
	batch: Batch;
	canMove: boolean;
	actions: HerdNavigatorActions;
}

/** The work on one batch, with words: the same actions as the /herd row, the rest under ⋮. */
export function BatchSheetActions({ batch, canMove, actions }: BatchSheetActionsProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const service = batch.active_service_order;
	const canStartService = batch.canStartService();
	const item = (icon: string, label: string, onClick: () => void) => (
		<MenuItem
			onClick={() => {
				setAnchor(null);
				onClick();
			}}
		>
			<ListItemIcon>
				<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
			</ListItemIcon>
			<ListItemText primaryTypographyProps={{ fontSize: '0.82rem' }}>{label}</ListItemText>
		</MenuItem>
	);

	return (
		<>
			{service && (
				<Button
					variant="outlined"
					onClick={() => actions.openServiceOrder(service.id)}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:clipboard-document-list</FuseSvgIcon>}
					sx={{ ...sheetButtonSx, color: SERVICE_COLOR, borderColor: SERVICE_COLOR }}
				>
					{`Servicio · ${service.code}`}
				</Button>
			)}
			{canStartService && (
				<Button
					variant="outlined"
					onClick={() => actions.startService({ id: batch.id, name: batch.name })}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:heart</FuseSvgIcon>}
					sx={sheetBreedingButtonSx}
				>
					Iniciar servicio
				</Button>
			)}
			<Button
				variant="outlined"
				color="inherit"
				onClick={() => actions.weigh(batch.id)}
				startIcon={<FuseSvgIcon size={16}>heroicons-outline:scale</FuseSvgIcon>}
				sx={sheetButtonSx}
			>
				Pesar lote
			</Button>
			<Button
				variant="outlined"
				color="inherit"
				onClick={() => actions.addCaravans(batch.id)}
				startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>}
				sx={sheetButtonSx}
			>
				Añadir caravanas
			</Button>
			{canMove && !isTerminalBatchType(batch.batch_type_code) && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={() =>
						actions.move({ id: batch.id, name: batch.name, currentPaddock: batch.current_paddock ?? null })
					}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
					sx={sheetButtonSx}
				>
					Mover de potrero
				</Button>
			)}
			<Tooltip title="Más acciones">
				<IconButton
					aria-label="Más acciones del lote"
					aria-haspopup="menu"
					onClick={(e) => setAnchor(e.currentTarget)}
					sx={{
						width: 34,
						height: 34,
						borderRadius: '6px',
						border: 1,
						borderColor: 'grey.300',
						color: 'text.primary'
					}}
				>
					<FuseSvgIcon size={16}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { width: 240, borderRadius: '10px', mt: 0.5 } } }}
			>
				{item('heroicons-outline:arrow-top-right-on-square', 'Abrir lote', () =>
					navigate(herdBatchPath(batch.id), { state: origin })
				)}
				{batch.untagged_calf_count > 0 &&
					item('heroicons-outline:tag', `Caravanear crías (${batch.untagged_calf_count})`, () =>
						actions.tagCalves(batch.id)
					)}
				{item('heroicons-outline:beaker', 'Registrar consumo', () => actions.consume(batch.id))}
				{item('heroicons-outline:table-cells', 'Pesaje por caravana', () =>
					navigate(`/herd/batches/${batch.id}/bulk-weight`)
				)}
				{item('heroicons-outline:printer', 'Planilla de control de peso', () =>
					navigate(`/herd/batches/${batch.id}/weight-sheet`)
				)}
			</Menu>
		</>
	);
}

export default BatchSheetActions;
