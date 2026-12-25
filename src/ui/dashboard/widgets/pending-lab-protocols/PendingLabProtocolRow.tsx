import React from 'react';
import { Box, Typography, Stack, Chip, Button, Tooltip, useTheme, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { PendingProtocolItem, LabUrgencyLevel } from './types';

interface PendingLabProtocolRowProps {
	item: PendingProtocolItem;
}

function UrgencyChip({ urgency, days }: { urgency: LabUrgencyLevel; days: number }) {
	if (urgency === 'OVERDUE') {
		return (
			<Chip
				size="small"
				icon={<FuseSvgIcon size={12}>heroicons-outline:exclamation-triangle</FuseSvgIcon>}
				label={`${days}d — DEMORADO`}
				sx={{
					bgcolor: 'tone.danger.soft',
					color: 'tone.danger.main',
					fontWeight: 600,
					fontSize: 'min',
					height: 22,
					borderRadius: '4px'
				}}
			/>
		);
	}

	if (urgency === 'ATTENTION') {
		return (
			<Chip
				size="small"
				icon={<FuseSvgIcon size={12}>heroicons-outline:clock</FuseSvgIcon>}
				label={`${days}d — EN PLAZO`}
				sx={{
					bgcolor: 'tone.attention.soft',
					color: 'tone.attention.main',
					fontWeight: 600,
					fontSize: 'min',
					height: 22,
					borderRadius: '4px'
				}}
			/>
		);
	}

	return (
		<Chip
			size="small"
			icon={<FuseSvgIcon size={12}>heroicons-outline:check-circle</FuseSvgIcon>}
			label={`${days}d — RECIENTE`}
			sx={{
				bgcolor: 'tone.done.soft',
				color: 'tone.done.main',
				fontWeight: 600,
				fontSize: 'min',
				height: 22,
				borderRadius: '4px'
			}}
		/>
	);
}

export const PendingLabProtocolRow: React.FC<PendingLabProtocolRowProps> = ({ item }) => {
	const theme = useTheme();
	const navigate = useNavigate();

	const { protocol, daysWaiting, urgency, pendingSamples, isDerived, destinationLabel, veterinarianDisplay } = item;

	const handleNavigateToProtocols = () => {
		navigate('/gestation/diagnostic-protocols');
	};

	const isExtractionAct = protocol.protocol_type === 'EXTRACTION_ACT';

	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: {
					xs: '1fr',
					sm: '1.4fr 1.2fr 1fr auto'
				},
				gap: 1.5,
				alignItems: 'center',
				px: 2,
				py: 1.25,
				borderRadius: '6px',
				border: '1px solid',
				borderColor: urgency === 'OVERDUE' ? alpha(theme.palette.error.main, 0.25) : theme.palette.divider,
				bgcolor: 'background.default',
				transition: 'all 0.15s ease',
				'&:hover': {
					bgcolor: 'action.hover',
					borderColor: urgency === 'OVERDUE' ? theme.palette.error.main : theme.palette.primary.main
				}
			}}
		>
			{/* 1. Protocol Identifier & Document Type */}
			<Stack
				spacing={0.5}
				alignItems="flex-start"
			>
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Typography
						sx={{
							fontVariantNumeric: 'tabular-nums',
							fontWeight: 600,
							color: 'text.primary',
							fontSize: 'data',
							letterSpacing: '0.02em'
						}}
					>
						{protocol.protocol_number}
					</Typography>

					<Chip
						size="small"
						label={isExtractionAct ? 'Acta Manga' : 'Protocolo'}
						sx={{
							height: 18,
							fontSize: 'min',
							fontWeight: 600,
							bgcolor: isExtractionAct
								? alpha(theme.palette.primary.main, 0.1)
								: alpha(theme.palette.info.main, 0.1),
							color: isExtractionAct ? 'primary.main' : 'info.main',
							borderRadius: '3px'
						}}
					/>
				</Stack>

				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Typography
						variant="caption"
						sx={{ color: 'text.secondary', fontSize: 'min' }}
					>
						Muestreo: {protocol.sample_date}
					</Typography>
					<UrgencyChip
						urgency={urgency}
						days={daysWaiting}
					/>
				</Stack>
			</Stack>

			{/* 2. Professional and Center */}
			<Stack spacing={0.25}>
				<Typography
					variant="body2"
					noWrap
					sx={{
						fontWeight: 600,
						fontSize: 'support',
						color: 'text.primary'
					}}
				>
					{veterinarianDisplay}
				</Typography>

				<Tooltip title={destinationLabel}>
					<Chip
						size="small"
						icon={
							<FuseSvgIcon size={12}>
								{isDerived ? 'heroicons-outline:truck' : 'heroicons-outline:home-modern'}
							</FuseSvgIcon>
						}
						label={destinationLabel}
						sx={{
							height: 20,
							fontSize: 'min',
							fontWeight: 600,
							bgcolor: isDerived
								? 'primary.soft'
								: 'primary.soft',
							color: isDerived ? ('primary.main') : 'primary.main',
							borderRadius: '4px',
							maxWidth: 220,
							justifyContent: 'flex-start',
							'& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' }
						}}
					/>
				</Tooltip>
			</Stack>

			{/* 3. Determinations / Pending Samples count */}
			<Stack
				spacing={0.25}
				alignItems={{ xs: 'flex-start', sm: 'center' }}
			>
				<Typography
					variant="body2"
					sx={{
						fontWeight: 600,
						fontSize: 'data',
						color: pendingSamples > 0 ? 'warning.dark' : 'text.primary'
					}}
				>
					{pendingSamples} {pendingSamples === 1 ? 'muestra' : 'muestras'}
				</Typography>
				<Typography
					variant="caption"
					sx={{
						color: 'text.secondary',
						fontSize: 'min',
					}}
				>
					En análisis de lab
				</Typography>
			</Stack>

			{/* 4. Action button */}
			<Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
				<Button
					size="small"
					variant="outlined"
					onClick={handleNavigateToProtocols}
					startIcon={<FuseSvgIcon size={14}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>}
					sx={{
						textTransform: 'none',
						fontSize: 'min',
						fontWeight: 600,
						borderRadius: '6px',
						px: 1.5,
						py: 0.4,
						borderColor: theme.palette.divider,
						color: 'text.primary',
						'&:hover': {
							borderColor: 'primary.main',
							bgcolor: alpha(theme.palette.primary.main, 0.04),
							color: 'primary.main'
						}
					}}
				>
					Gestionar
				</Button>
			</Box>
		</Box>
	);
};

export default PendingLabProtocolRow;
