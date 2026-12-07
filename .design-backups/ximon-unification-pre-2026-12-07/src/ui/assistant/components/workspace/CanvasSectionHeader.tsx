import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface CanvasSectionHeaderProps {
	icon: string;
	title: string;
	action?: ReactNode;
}

/** Small uppercase section title of the XIMON start page, with an optional link on the right. */
export function CanvasSectionHeader({ icon, title, action }: CanvasSectionHeaderProps) {
	return (
		<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
			<Typography
				component="h2"
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 1,
					fontSize: '0.8rem',
					fontWeight: 700,
					letterSpacing: '0.04em',
					textTransform: 'uppercase',
					color: 'text.secondary'
				}}
			>
				<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
				{title}
			</Typography>
			{action}
		</Box>
	);
}

export default CanvasSectionHeader;
