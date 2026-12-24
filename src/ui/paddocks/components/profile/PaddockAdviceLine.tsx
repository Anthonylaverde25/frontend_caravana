import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockAdvice } from './paddockProfileModel';

/** What the days or the land ask for, with where the animals could go; «Rotar» is in the header. */
export default function PaddockAdviceLine({ advice }: { advice: PaddockAdvice }) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 1.5,
				px: { xs: 1.75, sm: 2.5 },
				py: 1.5,
				borderRadius: '10px',
				bgcolor: (theme) => alpha(theme.palette.warning.main, 0.12)
			}}
		>
			<FuseSvgIcon
				size={20}
				sx={{ color: 'warning.dark', flexShrink: 0 }}
			>
				heroicons-outline:exclamation-circle
			</FuseSvgIcon>
			<Typography sx={{ fontSize: '0.875rem' }}>
				<strong>{`${advice.title}.`}</strong>
				{advice.detail && ` ${advice.detail}`}
			</Typography>
		</Box>
	);
}
