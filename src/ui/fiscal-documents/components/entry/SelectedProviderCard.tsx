import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { formatCuit } from '@/core/shared/domain/cuit';
import { sheetSubtleBg } from '../sheet/sheetStyles';

interface SelectedProviderCardProps {
	provider: Partner;
	canClear: boolean;
	onClear: () => void;
}

/** The provider already chosen for the sheet: name, CUIT and address, and how to unmark it. */
export default function SelectedProviderCard({ provider, canClear, onClear }: SelectedProviderCardProps) {
	return (
		<>
			<Box
				sx={{
					bgcolor: sheetSubtleBg,
					height: 56,
					px: 1.75,
					borderRadius: '8px',
					border: 1,
					borderColor: 'divider',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					boxSizing: 'border-box'
				}}
			>
				<Box
					sx={{
						display: 'flex',
						flexDirection: 'column',
						minWidth: 0,
						overflow: 'hidden',
						mr: 1
					}}
				>
					<Typography
						sx={{
							fontSize: '0.65rem',
							fontWeight: 800,
							color: 'text.secondary',
							textTransform: 'uppercase',
							letterSpacing: '0.04em',
							lineHeight: 1.2
						}}
					>
						Razón social
					</Typography>
					<Stack
						direction="row"
						spacing={1}
						alignItems="center"
						sx={{ minWidth: 0 }}
					>
						<Tooltip title={provider.name}>
							<Typography
								sx={{
									fontSize: '0.90rem',
									fontWeight: 700,
									color: 'text.primary',
									whiteSpace: 'nowrap',
									overflow: 'hidden',
									textOverflow: 'ellipsis',
									minWidth: 0
								}}
							>
								{provider.name}
							</Typography>
						</Tooltip>
						{provider.cuit && (
							<Chip
								size="small"
								label={`CUIT: ${formatCuit(provider.cuit)}`}
								sx={{
									fontFamily: 'monospace',
									fontWeight: 600,
									fontSize: '0.68rem',
									height: 20,
									bgcolor: 'background.paper',
									border: 1,
									borderColor: 'divider',
									flexShrink: 0
								}}
							/>
						)}
					</Stack>
				</Box>
				{canClear && (
					<Tooltip title="Desmarcar proveedor">
						<IconButton
							size="small"
							aria-label="Desmarcar proveedor"
							onClick={onClear}
							sx={{
								color: 'text.secondary',
								bgcolor: (theme) =>
									theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
								border: 1,
								borderColor: 'divider',
								width: 28,
								height: 28,
								p: 0,
								ml: 1,
								flexShrink: 0,
								borderRadius: '6px',
								boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
								transition: 'all 0.15s ease-in-out',
								'&:hover': {
									color: 'error.main',
									bgcolor: (theme) => alpha(theme.palette.error.main, 0.12),
									borderColor: (theme) => alpha(theme.palette.error.main, 0.35),
									transform: 'scale(1.05)'
								}
							}}
						>
							<FuseSvgIcon size={14}>heroicons-outline:x-mark</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				)}
			</Box>
			{provider.location && (
				<Tooltip title={provider.location}>
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							gap: 0.5,
							mt: 0.5,
							px: 0.75,
							minHeight: 18,
							overflow: 'hidden'
						}}
					>
						<FuseSvgIcon
							size={12}
							sx={{ color: 'text.secondary', flexShrink: 0 }}
						>
							heroicons-outline:map-pin
						</FuseSvgIcon>
						<Typography
							sx={{
								fontSize: '0.72rem',
								color: 'text.secondary',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis'
							}}
						>
							{provider.location}
						</Typography>
					</Box>
				</Tooltip>
			)}
		</>
	);
}
