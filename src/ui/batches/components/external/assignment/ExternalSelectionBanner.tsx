import { Box, Button, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useExternalGridStyles } from './externalGridStyles';

interface ExternalSelectionBannerProps {
	count: number;
	busy: boolean;
	onTransfer: () => void;
	onClear: () => void;
}

/** What is marked and where it can go (Pedigree pattern). */
export function ExternalSelectionBanner({ count, busy, onTransfer, onClear }: ExternalSelectionBannerProps) {
	const { active, isDark } = useExternalGridStyles();

	return (
		<Paper
			elevation={0}
			sx={{
				mb: 2,
				p: 1.5,
				borderRadius: '8px',
				border: '1px solid',
				borderColor: alpha(active, isDark ? 0.22 : 0.16),
				bgcolor: alpha(active, isDark ? 0.08 : 0.05),
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				flexWrap: 'wrap',
				gap: 1.5
			}}
		>
			<Stack
				direction="row"
				spacing={1.5}
				alignItems="center"
			>
				<Box
					sx={{
						px: 1.25,
						py: 0.5,
						borderRadius: '6px',
						bgcolor: alpha(active, 0.14),
						color: active,
						fontSize: 'min',
						fontWeight: 600,
						whiteSpace: 'nowrap'
					}}
				>
					{count} {count === 1 ? 'seleccionada' : 'seleccionadas'}
				</Box>
				<Typography
					variant="body2"
					sx={{ fontWeight: 500, color: 'text.primary' }}
				>
					Asignación: caravanas externas listas para incorporarse a un lote propio
				</Typography>
			</Stack>

			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				flexWrap="wrap"
				useFlexGap
			>
				<Button
					variant="contained"
					size="small"
					disabled={busy}
					onClick={onTransfer}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-right-start-on-rectangle</FuseSvgIcon>}
					sx={{ fontWeight: 600, textTransform: 'none', px: 2, whiteSpace: 'nowrap', height: 30 }}
				>
					{busy ? 'Transfiriendo...' : 'Transferir a lote propio…'}
				</Button>

				<Tooltip title="Limpiar Selección">
					<IconButton
						size="small"
						onClick={onClear}
						sx={{ height: 30, width: 30, color: 'text.secondary' }}
					>
						<FuseSvgIcon size={16}>heroicons-outline:x-circle</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Stack>
		</Paper>
	);
}

export default ExternalSelectionBanner;
