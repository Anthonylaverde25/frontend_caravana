import { Box, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface MapPanelHeaderProps {
	title: string;
	detail: string;
	closeLabel: string;
	onClose: () => void;
	divider?: boolean;
}

/** Title of the panel beside the map, with its close mark. */
export default function MapPanelHeader({ title, detail, closeLabel, onClose, divider = false }: MapPanelHeaderProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'flex-start',
				justifyContent: 'space-between',
				gap: 1,
				px: 2.5,
				pt: 2,
				pb: 1.5,
				borderBottom: divider ? 1 : 0,
				borderColor: 'divider'
			}}
		>
			<Box sx={{ minWidth: 0 }}>
				<Typography
					component="h2"
					sx={{ fontSize: '1.2rem', fontWeight: 600, lineHeight: 1.3 }}
				>
					{title}
				</Typography>
				<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>{detail}</Typography>
			</Box>
			<IconButton
				onClick={onClose}
				aria-label={closeLabel}
				sx={{ mt: -0.75, mr: -1.25 }}
			>
				<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
			</IconButton>
		</Box>
	);
}
