import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

interface MapPanelRowProps {
	label: string;
	value: string;
	detail?: string;
	/** An action on this figure, under it. */
	action?: ReactNode;
}

/** One fact per line, no boxes: its name on the left, the value and what explains it on the right. */
export default function MapPanelRow({ label, value, detail, action }: MapPanelRowProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				gap: 1.5,
				minHeight: 56,
				py: 0.75,
				borderBottom: 1,
				borderColor: 'divider'
			}}
		>
			<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>{label}</Typography>
			<Box sx={{ minWidth: 0, textAlign: 'right' }}>
				<Typography sx={{ fontSize: '0.94rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
					{value}
				</Typography>
				{detail && <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{detail}</Typography>}
				{action}
			</Box>
		</Box>
	);
}
