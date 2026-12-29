import { Box, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface OutcomeBoxProps {
	lines: string[];
	/** It is being read again: the lines may still change. */
	stale?: boolean;
}

/** «Qué va a pasar», one line per consequence. */
export default function OutcomeBox({ lines, stale = false }: OutcomeBoxProps) {
	if (lines.length === 0) return null;

	return (
		<Box sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover', opacity: stale ? 0.6 : 1 }}>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontWeight: 600, display: 'block', mb: 0.75 }}
			>
				Qué va a pasar
			</Typography>
			<Stack spacing={0.5}>
				{[...new Set(lines)].map((line) => (
					<Stack
						key={line}
						direction="row"
						spacing={1}
						alignItems="flex-start"
					>
						<FuseSvgIcon
							size={16}
							sx={{ color: 'text.secondary', mt: '2px' }}
						>
							heroicons-outline:arrow-right
						</FuseSvgIcon>
						<Typography sx={{ fontSize: 'support' }}>{line}</Typography>
					</Stack>
				))}
			</Stack>
		</Box>
	);
}
