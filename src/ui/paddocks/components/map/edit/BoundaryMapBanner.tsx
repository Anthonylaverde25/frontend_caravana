import { Box, Paper, Typography } from '@mui/material';

/**
 * One line over the top of the map saying what a click on the photo does right now. It sits in
 * the space between the edit panel (left) and the zoom buttons (right), and wraps on narrow maps.
 */
export default function BoundaryMapBanner({ text }: { text: string }) {
	return (
		<Box
			sx={{
				position: 'absolute',
				top: 12,
				left: 324,
				right: 56,
				zIndex: 2,
				display: 'flex',
				justifyContent: 'center',
				pointerEvents: 'none'
			}}
		>
			<Paper
				elevation={2}
				role="status"
				sx={{
					px: 2,
					py: 0.75,
					borderRadius: '16px',
					bgcolor: 'rgba(15, 23, 42, 0.82)',
					color: 'common.white',
					textAlign: 'center'
				}}
			>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600 }}
				>
					{text}
				</Typography>
			</Paper>
		</Box>
	);
}
