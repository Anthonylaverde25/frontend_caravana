import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { GUTTER } from './lineTableSx';

interface ProfileSectionProps {
	title: string;
	/** What it says, in a sentence. */
	note?: string | null;
	actions?: ReactNode;
	/** A table goes from side to side: no margin around it. */
	flush?: boolean;
	children: ReactNode;
}

/** One section of the paddock page: its title line, always as tall, and its content. */
export default function ProfileSection({ title, note, actions, flush = false, children }: ProfileSectionProps) {
	return (
		<Box
			component="section"
			sx={{ minWidth: 0 }}
		>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					justifyContent: 'space-between',
					columnGap: 2,
					rowGap: 1,
					minHeight: 56,
					px: GUTTER,
					py: 1.25
				}}
			>
				<Box sx={{ minWidth: 0 }}>
					<Typography
						component="h2"
						sx={{ fontSize: 'section', fontWeight: 600, lineHeight: 1.4 }}
					>
						{title}
					</Typography>
					{note && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{note}</Typography>}
				</Box>
				{actions}
			</Box>
			{flush ? children : <Box sx={{ px: GUTTER, pb: 2.5 }}>{children}</Box>}
		</Box>
	);
}
