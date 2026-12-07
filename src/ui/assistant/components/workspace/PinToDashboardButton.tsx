import { useState } from 'react';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { AssistantBlock } from '@/core/assistant/domain/AssistantTypes';
import { newInstanceId } from '@/ui/dashboard/registry/boardTemplates';
import { appendWidgetToBoard, listPinTargets, type PinTarget } from '@/ui/dashboard/storage/dashboardBoardsStorage';
import { encodePinnedBlock, XIMON_PINNED_WIDGET_ID } from '@/ui/dashboard/widgets/ximon/pinnedBlockConfig';
import { DASHBOARD_ROUTE } from '@/ui/ximon/ximonRoutes';

interface PinToDashboardButtonProps {
	block: AssistantBlock;
	question: string | null;
	conversationId: string | null;
}

/** "Fijar en el dashboard": copies an answer's chart, table or KPIs to a board of the user's choice. */
export function PinToDashboardButton({ block, question, conversationId }: PinToDashboardButtonProps) {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [targets, setTargets] = useState<PinTarget[]>([]);

	const openMenu = (anchor: HTMLElement) => {
		setTargets(listPinTargets());
		setAnchorEl(anchor);
	};

	const pin = (target: PinTarget) => {
		setAnchorEl(null);
		const pinned = appendWidgetToBoard(target.id, {
			instanceId: newInstanceId(),
			widgetId: XIMON_PINNED_WIDGET_ID,
			size: block.type === 'table' ? 'L' : 'M',
			title: question ?? undefined,
			config: encodePinnedBlock({ block, question, pinnedAt: new Date().toISOString(), conversationId })
		});

		if (!pinned) {
			enqueueSnackbar('Ese tablero ya no existe.', { variant: 'error' });
			return;
		}

		enqueueSnackbar(`Fijado en «${target.name}».`, {
			variant: 'success',
			action: () => (
				<Button
					size="small"
					onClick={() => navigate(`${DASHBOARD_ROUTE}?board=${target.id}`)}
					sx={{ color: 'inherit', fontWeight: 700, textTransform: 'none' }}
				>
					Ver tablero
				</Button>
			)
		});
	};

	return (
		<>
			<Button
				size="small"
				variant="text"
				aria-haspopup="menu"
				onClick={(event) => openMenu(event.currentTarget)}
				startIcon={<FuseSvgIcon size={15}>lucide:pin</FuseSvgIcon>}
				sx={{
					fontSize: '0.75rem',
					fontWeight: 600,
					textTransform: 'none',
					py: 0.25,
					px: 1,
					color: 'text.secondary',
					'&:hover': { color: 'primary.main', bgcolor: 'action.hover' }
				}}
			>
				Fijar en el dashboard
			</Button>
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={() => setAnchorEl(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { mt: 0.5, minWidth: 220, borderRadius: '8px', boxShadow: 3 } } }}
			>
				<Typography
					sx={{ px: 2, pt: 1, pb: 0.5, fontSize: '0.72rem', fontWeight: 600, color: 'text.secondary' }}
				>
					¿En qué tablero?
				</Typography>
				{targets.map((target) => (
					<MenuItem
						key={target.id}
						onClick={() => pin(target)}
						sx={{ fontSize: '0.85rem' }}
					>
						<ListItemIcon sx={{ minWidth: 30 }}>
							<FuseSvgIcon size={16}>{target.icon || 'heroicons-outline:squares-2x2'}</FuseSvgIcon>
						</ListItemIcon>
						{target.name}
					</MenuItem>
				))}
			</Menu>
		</>
	);
}

export default PinToDashboardButton;
