import Button from '@mui/material/Button';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useLoadDocument } from '../hooks/useLoadDocument';

/** "Cargar documento": picks a photo or PDF of a field sheet and opens it in the sheet flow. */
export function LoadDocumentButton() {
	const { openPicker, input } = useLoadDocument();

	return (
		<>
			<Button
				size="small"
				variant="outlined"
				color="inherit"
				onClick={openPicker}
				startIcon={<FuseSvgIcon size={15}>heroicons-outline:arrow-up-tray</FuseSvgIcon>}
				sx={{
					textTransform: 'none',
					fontWeight: 600,
					fontSize: '0.8rem',
					borderRadius: '6px',
					px: 1.25,
					color: 'text.primary',
					borderColor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.16)' : '#e2e8f0'),
					bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : '#f1f5f9'),
					'&:hover': {
						borderColor: (theme) =>
							theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.24)' : '#cbd5e1',
						bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : '#e2e8f0')
					}
				}}
			>
				Cargar documento
			</Button>
			{input}
		</>
	);
}

export default LoadDocumentButton;
