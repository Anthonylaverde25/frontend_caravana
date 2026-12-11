import { Box, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface PlaceSummaryNoteProps {
	lines: string[];
	/** The review is being read again: the lines may still change. */
	stale?: boolean;
	title?: string;
}

/** The place summary (M5) under the review: what will happen where the bulls go out, read-only. */
export default function PlaceSummaryNote({ lines, stale = false, title = 'Qué va a pasar en el lugar' }: PlaceSummaryNoteProps) {
	if (lines.length === 0) return null;

	return (
		<Box sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover', opacity: stale ? 0.6 : 1 }}>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}
			>
				{title}
			</Typography>
			<Stack spacing={0.5}>
				{lines.map((line) => (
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
							heroicons-outline:map-pin
						</FuseSvgIcon>
						<Typography sx={{ fontSize: '0.8rem' }}>{line}</Typography>
					</Stack>
				))}
			</Stack>
		</Box>
	);
}
