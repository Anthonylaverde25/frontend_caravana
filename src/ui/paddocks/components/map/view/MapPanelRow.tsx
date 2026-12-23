import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

interface MapPanelRowProps {
	label: string;
	value: ReactNode;
	/** What explains the value; several facts go one per line, split by line breaks. */
	detail?: string;
	/** An action on this fact, at the end of its line. */
	action?: ReactNode;
}

/** One fact per line, with no boxes or rules: its name, then the value and what explains it, all from the left. */
export default function MapPanelRow({ label, value, detail, action }: MapPanelRowProps) {
	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minHeight: 48, py: 0.75 }}>
			<Typography sx={{ width: 112, flexShrink: 0, fontSize: '0.875rem', color: 'text.secondary' }}>
				{label}
			</Typography>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<Typography
					component="div"
					sx={{ fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' }}
				>
					{value}
				</Typography>
				{detail && (
					<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', whiteSpace: 'pre-line' }}>
						{detail}
					</Typography>
				)}
			</Box>
			{action}
		</Box>
	);
}
