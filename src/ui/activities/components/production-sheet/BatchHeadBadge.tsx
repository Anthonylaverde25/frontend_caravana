import { Box, Typography, lighten } from '@mui/material';
import { stageAccent } from './stageUi';

interface BatchHeadBadgeProps {
	head: number;
	stageColor: string;
}

/** The head count of a batch, the figure people scan a stage column for, in a tile of the stage hue. */
export default function BatchHeadBadge({ head, stageColor }: BatchHeadBadgeProps) {
	const accent = stageAccent(stageColor);
	const ink = (dark: boolean) => (dark ? lighten(stageColor, 0.35) : accent.ink);

	return (
		<Box
			aria-label={`${head} cabezas`}
			sx={{
				width: 56,
				height: 56,
				borderRadius: '10px',
				bgcolor: accent.tint,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center'
			}}
		>
			<Typography
				aria-hidden
				sx={{
					fontSize: '1.25rem',
					fontWeight: 700,
					lineHeight: 1.1,
					fontVariantNumeric: 'tabular-nums',
					color: (t) => ink(t.palette.mode === 'dark')
				}}
			>
				{head}
			</Typography>
			<Typography
				aria-hidden
				sx={{ fontSize: '0.68rem', lineHeight: 1.2, color: (t) => ink(t.palette.mode === 'dark') }}
			>
				cab.
			</Typography>
		</Box>
	);
}
