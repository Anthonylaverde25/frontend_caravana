import { Box, DialogTitle, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ReleaseBullsTitleProps {
	paddockName: string;
	onClose: () => void;
}

/** The header of «Soltar toros»: the paddock the bulls go out to, and the close button. */
export default function ReleaseBullsTitle({ paddockName, onClose }: ReleaseBullsTitleProps) {
	return (
		<DialogTitle
			sx={{
				p: 2,
				px: 3,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				borderBottom: 1,
				borderColor: 'divider'
			}}
		>
			<Stack
				direction="row"
				spacing={1.5}
				alignItems="center"
			>
				<Box
					sx={{
						p: 1,
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						borderRadius: '6px',
						display: 'flex'
					}}
				>
					<FuseSvgIcon size={20}>heroicons-outline:heart</FuseSvgIcon>
				</Box>
				<Box>
					<Typography
						variant="h6"
						sx={{ fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.2 }}
					>
						{`Soltar toros: ${paddockName}`}
					</Typography>
					<Typography
						variant="caption"
						sx={{ color: 'text.secondary' }}
					>
						Una orden de servicio para los lotes marcados del potrero
					</Typography>
				</Box>
			</Stack>
			<IconButton
				size="small"
				onClick={onClose}
				sx={{ color: 'primary.main' }}
			>
				<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
			</IconButton>
		</DialogTitle>
	);
}
