import {
	Avatar,
	Box,
	Chip,
	IconButton,
	Paper,
	Stack,
	Tooltip,
	Typography,
	alpha,
	useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PedigreeAncestorNode } from '@/core/genetics';
import { formatNodeTag, getVitalStatusBadge } from '../pedigreeRiskTheme';
import { getAncestorKey, traceTargetFromAncestor, type TraceTarget } from './bracketTreeModel';

interface BracketAnimalCardProps {
	node: PedigreeAncestorNode | undefined;
	role: string;
	isMaleDefault: boolean;
	commonAncestorKeys: Set<string>;
	onSelectCaravan: (id: number) => void;
	onTraceAncestor: (target: TraceTarget) => void;
}

export default function BracketAnimalCard({
	node,
	role,
	isMaleDefault,
	commonAncestorKeys,
	onSelectCaravan,
	onTraceAncestor,
}: BracketAnimalCardProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	if (!node || node.is_unknown || node.node_type === 'UNKNOWN') {
		return (
			<Paper
				elevation={0}
				sx={{
					px: 1.5,
					py: 1,
					width: 'fit-content',
					minWidth: 195,
					boxSizing: 'border-box',
					border: '1.5px dashed',
					borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
					borderRadius: '6px',
					bgcolor: isDark ? 'rgba(255,255,255,0.015)' : '#f8fafc',
					opacity: 0.68,
				}}
			>
				<Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.66rem', color: 'text.secondary', textTransform: 'uppercase' }}>
					{role}
				</Typography>
				<Typography variant="body2" sx={{ fontSize: '0.72rem', color: 'text.disabled', fontStyle: 'italic', mt: 0.2 }}>
					— Sin registro
				</Typography>
			</Paper>
		);
	}

	const isSemenSire = node.node_type === 'SEMEN_SIRE';
	const isMale = node.sex ? node.sex === 'M' : isMaleDefault;
	const nodeKey = getAncestorKey(node);
	const isCommonAncestor = Boolean(nodeKey && commonAncestorKeys.has(nodeKey));
	const vitalBadge = getVitalStatusBadge(node.status);
	const canFocusTree = !isSemenSire && node.id !== null;
	const traceTarget = traceTargetFromAncestor(node);
	const accentColor = isCommonAncestor ? '#ea580c' : isSemenSire ? '#6366f1' : isMale ? '#0284c7' : '#db2777';

	return (
		<Paper
			elevation={0}
			sx={{
				px: 1.5,
				py: 1,
				width: 'fit-content',
				minWidth: 210,
				maxWidth: 270,
				boxSizing: 'border-box',
				borderRadius: '6px',
				bgcolor: isDark ? '#1e293b' : '#ffffff',
				border: '1.5px solid',
				borderColor: isCommonAncestor ? '#ea580c' : alpha(accentColor, 0.5),
				borderLeft: '4.5px solid',
				borderLeftColor: accentColor,
				boxShadow: isCommonAncestor ? `0 0 10px ${alpha('#ea580c', 0.35)}` : '0 2px 5px rgba(0,0,0,0.05)',
				display: 'flex',
				flexDirection: 'column',
				gap: 0.6,
			}}
		>
			<Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
				<Typography
					variant="caption"
					sx={{ fontWeight: 800, fontSize: '0.64rem', color: accentColor, textTransform: 'uppercase', letterSpacing: '0.3px', whiteSpace: 'nowrap' }}
				>
					{role}
				</Typography>
				{isSemenSire ? (
					<Chip size="small" label="Semen ext." color="primary" variant="outlined" sx={{ height: 16, fontSize: '0.58rem', fontWeight: 700 }} />
				) : vitalBadge ? (
					<Chip size="small" label={vitalBadge.label} color={vitalBadge.color} variant="outlined" sx={{ height: 16, fontSize: '0.58rem', fontWeight: 700 }} />
				) : null}
			</Stack>

			<Stack direction="row" spacing={1.2} alignItems="center" justifyContent="space-between">
				<Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
					<Avatar
						sx={{
							width: 28,
							height: 28,
							flexShrink: 0,
							bgcolor: accentColor,
							color: '#ffffff',
							fontSize: '0.8rem',
							fontWeight: 900,
							borderRadius: '4px',
						}}
					>
						{isSemenSire ? '🧪' : isMale ? '♂' : '♀'}
					</Avatar>

					<Box sx={{ minWidth: 0 }}>
						<Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.88rem', lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
							{formatNodeTag(node.identification, node.label)}
						</Typography>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
							{isSemenSire
								? `${node.stud_name || 'Cabaña ext.'}${node.registry_code ? ` · ${node.registry_code}` : ''}`
								: `${node.category || 'Bovino'} • ${node.breed || 'Sin raza'}`}
						</Typography>
					</Box>
				</Stack>

				<Stack direction="row" spacing={0.4} alignItems="center" sx={{ flexShrink: 0 }}>
					{traceTarget && (
						<Tooltip title={isCommonAncestor ? 'Ver ruta de repetición' : 'Ver ruta genealógica'}>
							<IconButton
								size="small"
								onClick={() => onTraceAncestor(traceTarget)}
								sx={{
									p: 0.4,
									border: '1px solid',
									borderColor: isCommonAncestor ? '#fdba74' : 'divider',
									bgcolor: isCommonAncestor ? '#fff7ed' : 'transparent',
									color: isCommonAncestor ? '#ea580c' : 'text.secondary',
									borderRadius: '4px',
								}}
							>
								<FuseSvgIcon size={15}>heroicons-outline:map</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}

					{canFocusTree && (
						<Tooltip title="Centrar árbol en este animal">
							<IconButton
								size="small"
								onClick={() => onSelectCaravan(node.id!)}
								sx={{
									p: 0.4,
									border: '1px solid',
									borderColor: 'divider',
									color: 'primary.main',
									borderRadius: '4px',
								}}
							>
								<FuseSvgIcon size={15}>heroicons-outline:arrows-pointing-in</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}
				</Stack>
			</Stack>
		</Paper>
	);
}
