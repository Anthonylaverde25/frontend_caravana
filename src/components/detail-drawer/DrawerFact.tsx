import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface DrawerFactProps {
	icon: string;
	color?: string;
	/** The colour of the app, for the fact that can be acted on. */
	accent?: boolean;
	label: string;
	value: string;
	detail?: ReactNode;
	action?: ReactNode;
}

/** One fact with its mark: what it is in small, its value, and what explains it. */
export default function DrawerFact({
	icon,
	color = '#64748B',
	accent = false,
	label,
	value,
	detail,
	action
}: DrawerFactProps) {
	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25 }}>
			<Box
				sx={{
					display: 'grid',
					placeItems: 'center',
					width: 44,
					height: 44,
					flexShrink: 0,
					borderRadius: '12px',
					bgcolor: accent ? 'primary.soft' : alpha(color, 0.13),
					color: accent ? 'primary.main' : color
				}}
			>
				<FuseSvgIcon size={22}>{icon}</FuseSvgIcon>
			</Box>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{label}</Typography>
				<Typography sx={{ fontSize: 'data', fontWeight: 500 }}>{value}</Typography>
				{detail && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{detail}</Typography>}
			</Box>
			{action}
		</Box>
	);
}
