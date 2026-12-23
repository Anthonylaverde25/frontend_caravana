import { Box, Button, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockAdvice } from './paddockProfileModel';

interface PaddockAdviceLineProps {
	advice: PaddockAdvice;
	/** Null without permission, or with no batch to move. */
	onRotate: (() => void) | null;
}

/** What the days or the land ask for, with where the animals could go and the way to do it. */
export default function PaddockAdviceLine({ advice, onRotate }: PaddockAdviceLineProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				gap: 1.5,
				px: { xs: 2.5, md: 3.5 },
				py: 1.5,
				bgcolor: (theme) => alpha(theme.palette.warning.main, 0.08)
			}}
		>
			<FuseSvgIcon
				size={18}
				sx={{ color: 'warning.dark', flexShrink: 0 }}
			>
				heroicons-outline:arrows-right-left
			</FuseSvgIcon>
			<Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
				<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{advice.title}</Typography>
				{advice.detail && (
					<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{advice.detail}</Typography>
				)}
			</Box>
			{onRotate && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onRotate}
					sx={{
						borderRadius: '6px',
						borderColor: 'divider',
						bgcolor: 'background.paper',
						fontWeight: 600,
						textTransform: 'none'
					}}
				>
					Rotar
				</Button>
			)}
		</Box>
	);
}
