import React from 'react';
import { Box, Typography, Button, IconButton, Tooltip, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { DASHBOARD_SURFACE } from '../../theme/dashboardTokens';
import { StatusPill } from '../../components/primitives/StatusPill';
import { PendingLabMetrics } from './types';

interface PendingLabProtocolsHeaderProps {
	metrics: PendingLabMetrics;
	isExpanded: boolean;
	onToggleExpand: () => void;
}

export const PendingLabProtocolsHeader: React.FC<PendingLabProtocolsHeaderProps> = ({
	metrics,
	isExpanded,
	onToggleExpand
}) => {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const navigate = useNavigate();

	const hasOverdue = metrics.overdueCount > 0;

	return (
		<Box
			sx={{
				px: 2.25,
				py: 1.35,
				bgcolor: isDark ? DASHBOARD_SURFACE.headerBgDark : DASHBOARD_SURFACE.headerBgLight,
				borderBottom: 1,
				borderColor: 'divider',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				flexWrap: 'wrap',
				gap: 1.5
			}}
		>
			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, minWidth: 0 }}>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
					<Typography
						component="h2"
						sx={{
							fontWeight: 700,
							color: 'text.primary',
							fontSize: '0.875rem',
							letterSpacing: '-0.01em',
							lineHeight: 1.25
						}}
					>
						Protocolos de Laboratorio en Espera
					</Typography>
					{hasOverdue && (
						<Tooltip title="Protocolos con más de 14 días esperando resultado de laboratorio">
							<span>
								<StatusPill
									tone="bad"
									label={`${metrics.overdueCount} demorado${metrics.overdueCount !== 1 ? 's' : ''}`}
									hideIcon
								/>
							</span>
						</Tooltip>
					)}
				</Box>
				<Typography
					sx={{
						color: 'text.secondary',
						fontSize: '0.75rem',
						fontVariantNumeric: 'tabular-nums',
						lineHeight: 1.35
					}}
				>
					{`${metrics.totalProtocols} protocolo${metrics.totalProtocols !== 1 ? 's' : ''} · ${metrics.totalPendingSamples} tubo${metrics.totalPendingSamples !== 1 ? 's' : ''} pendientes de informe`}
				</Typography>
			</Box>

			<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
				<Button
					size="small"
					variant="text"
					onClick={() => navigate('/gestation/diagnostic-protocols')}
					endIcon={<FuseSvgIcon size={13}>heroicons-outline:arrow-right</FuseSvgIcon>}
					sx={{
						textTransform: 'none',
						fontSize: '0.75rem',
						fontWeight: 600,
						borderRadius: '4px',
						px: 1,
						py: 0.375,
						color: 'primary.main'
					}}
				>
					Ver módulo
				</Button>

				<Tooltip title={isExpanded ? 'Plegar listado' : 'Desplegar listado'}>
					<IconButton
						size="small"
						onClick={onToggleExpand}
						sx={{
							width: 28,
							height: 28,
							color: 'text.secondary',
							border: 1,
							borderColor: 'divider',
							borderRadius: '4px'
						}}
					>
						<FuseSvgIcon size={15}>
							{isExpanded ? 'heroicons-outline:chevron-up' : 'heroicons-outline:chevron-down'}
						</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Box>
		</Box>
	);
};

export default PendingLabProtocolsHeader;
