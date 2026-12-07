import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { Link } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { secondaryHeaderActionCellSx } from '@/ui/home/components/headerActionCellSx';
import { XIMON_HISTORY_ROUTE } from '../ximonRoutes';

interface HistoryLinkButtonProps {
	/** Saved, non-archived conversations. */
	savedCount: number;
}

/** "Historial": goes to the saved conversations page (it used to be a popover). */
export function HistoryLinkButton({ savedCount }: HistoryLinkButtonProps) {
	return (
		<Button
			size="small"
			variant="text"
			component={Link}
			to={XIMON_HISTORY_ROUTE}
			title="Ir al historial"
			startIcon={<FuseSvgIcon size={16}>heroicons-outline:clock</FuseSvgIcon>}
			sx={secondaryHeaderActionCellSx}
		>
			Historial
			{savedCount > 0 && (
				<Box
					component="span"
					sx={{
						ml: 1,
						px: 0.75,
						minWidth: 20,
						height: 20,
						display: 'inline-flex',
						alignItems: 'center',
						justifyContent: 'center',
						borderRadius: '2px',
						border: 1,
						borderColor: 'divider',
						bgcolor: 'background.paper',
						fontSize: '0.72rem',
						fontWeight: 600,
						color: 'text.secondary',
						fontVariantNumeric: 'tabular-nums'
					}}
				>
					{savedCount}
				</Box>
			)}
		</Button>
	);
}

export default HistoryLinkButton;
