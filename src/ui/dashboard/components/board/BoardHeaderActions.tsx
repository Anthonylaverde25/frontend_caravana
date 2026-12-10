import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import {
	dangerHeaderActionCellSx,
	headerActionCellsContainerSx,
	primaryHeaderActionCellSx,
	secondaryHeaderActionCellSx
} from '@/ui/home/components/headerActionCellSx';
import type { DashboardBoard } from '../../types/dashboard.types';

interface BoardHeaderActionsProps {
	board: DashboardBoard;
	isEditing: boolean;
	isCustomized?: boolean;
	onEdit: () => void;
	onDelete: () => void;
	onReset?: () => void;
}

/**
 * Right-edge rectangular cell actions for the Dashboard inside HomeViewHeader,
 * matching XIMON's "Cargar planilla" / "Historial" cells for visual homogeneity.
 */
export function BoardHeaderActions({
	board,
	isEditing,
	isCustomized,
	onEdit,
	onDelete,
	onReset
}: BoardHeaderActionsProps) {
	if (isEditing) return null;

	const showReset = Boolean(board.isSystem && isCustomized && onReset);
	const showDelete = !board.isSystem;
	const showCustomize = board.id !== 'sys_reproductive' && board.id !== 'sys_accounting';

	if (!showReset && !showDelete && !showCustomize) return null;

	return (
		<Box sx={headerActionCellsContainerSx}>
			{showReset && (
				<Button
					size="small"
					variant="text"
					onClick={onReset}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-path</FuseSvgIcon>}
					sx={secondaryHeaderActionCellSx}
				>
					Restablecer diseño
				</Button>
			)}
			{showDelete && (
				<Button
					size="small"
					variant="text"
					onClick={onDelete}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:trash</FuseSvgIcon>}
					sx={dangerHeaderActionCellSx}
				>
					Eliminar
				</Button>
			)}
			{showCustomize && (
				<Button
					size="small"
					variant="text"
					onClick={onEdit}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>}
					sx={primaryHeaderActionCellSx}
				>
					Personalizar tablero
				</Button>
			)}
		</Box>
	);
}

export default BoardHeaderActions;
