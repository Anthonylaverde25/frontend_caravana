import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Avatar, Box, Card, CardContent, Chip, IconButton, Stack, Tooltip, Typography, alpha, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingValue, type InbreedingRisk, type VitalStatus } from '@/core/genetics';
import { formatNodeTag, getRiskPalette, getVitalStatusBadge } from '../pedigreeRiskTheme';

export interface CattleNodeData {
	nodeKey: string;
	nodeType: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semenSireId?: number | null;
	identification: string | null;
	label: string;
	sex: 'M' | 'H' | null;
	category?: string | null;
	breed?: string | null;
	batchName?: string | null;
	status?: VitalStatus | null;
	fx: number | null;
	fxRisk: InbreedingRisk;
	fMin?: number | null;
	fMax?: number | null;
	completeness5g?: number | null;
	studName?: string | null;
	registryCode?: string | null;
	isRoot?: boolean;
	onOpenMatingAdvisor?: (id: number, sex: 'M' | 'H' | null) => void;
	[key: string]: unknown;
}

function CattleNode({ data, selected }: NodeProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const nodeData = data as unknown as CattleNodeData;
	const isSemenSire = nodeData.nodeType === 'SEMEN_SIRE';
	const isMale = nodeData.sex === 'M' || isSemenSire;
	const isRoot = Boolean(nodeData.isRoot);
	const riskPalette = getRiskPalette(nodeData.fxRisk, isDark);
	const vitalBadge = !isSemenSire ? getVitalStatusBadge(nodeData.status) : null;
	const fxLabel = isSemenSire
		? 'Semen externo'
		: `Fx: ${formatInbreedingValue(nodeData.fx, nodeData.fxRisk, nodeData.fMin, nodeData.fMax)}`;
	const accentColor = isSemenSire ? '#6366f1' : isMale ? '#0284c7' : '#db2777';

	return (
		<Box sx={{ position: 'relative', width: 248 }}>
			<Handle
				type="target"
				position={Position.Top}
				style={{ width: 10, height: 10, background: accentColor, border: '2px solid #ffffff', top: -5, zIndex: 10 }}
			/>

			<Card
				variant="outlined"
				sx={{
					width: '100%',
					borderRadius: '8px',
					bgcolor: isDark ? 'background.paper' : '#ffffff',
					border: '1.5px solid',
					borderColor: selected ? 'primary.main' : isRoot ? '#f59e0b' : accentColor,
					borderLeft: '5px solid',
					borderLeftColor: accentColor,
					boxShadow: selected
						? `0 0 14px ${alpha(theme.palette.primary.main, 0.4)}`
						: isRoot
						? '0 0 14px rgba(245, 158, 11, 0.35)'
						: '0 4px 10px rgba(0,0,0,0.06)',
				}}
			>
				<CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
					<Stack direction="row" spacing={1.2} alignItems="center" justifyContent="space-between">
						<Stack direction="row" spacing={1.2} alignItems="center" sx={{ minWidth: 0 }}>
							<Avatar sx={{ width: 32, height: 32, bgcolor: accentColor, color: '#ffffff', fontSize: '0.75rem', fontWeight: 800 }}>
								{isSemenSire ? '🧪' : isMale ? '♂' : '♀'}
							</Avatar>
							<Box sx={{ minWidth: 0 }}>
								<Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.86rem', color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
									{formatNodeTag(nodeData.identification, nodeData.label)}
								</Typography>
								<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.67rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
									{isSemenSire
										? `${nodeData.studName || 'Cabaña ext.'}${nodeData.registryCode ? ` · ${nodeData.registryCode}` : ''}`
										: `${nodeData.category || 'Bovino'} • ${nodeData.breed || 'Sin raza'}`}
								</Typography>
							</Box>
						</Stack>

						{!isSemenSire && nodeData.id !== null && nodeData.onOpenMatingAdvisor && (
							<Tooltip title="Simular cruza con este animal">
								<IconButton
									size="small"
									color="warning"
									onClick={(e) => {
										e.stopPropagation();
										nodeData.onOpenMatingAdvisor?.(nodeData.id!, nodeData.sex);
									}}
									sx={{ p: 0.5 }}
								>
									<FuseSvgIcon size={16}>heroicons-outline:sparkles</FuseSvgIcon>
								</IconButton>
							</Tooltip>
						)}
					</Stack>

					<Stack direction="row" spacing={0.75} justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
						<Chip
							size="small"
							label={fxLabel}
							sx={{
								height: 18,
								fontSize: '0.62rem',
								fontWeight: 800,
								bgcolor: isSemenSire ? alpha('#6366f1', 0.14) : riskPalette.bg,
								color: isSemenSire ? '#6366f1' : riskPalette.text,
								border: '1px solid',
								borderColor: isSemenSire ? alpha('#6366f1', 0.4) : riskPalette.border,
							}}
						/>

						{vitalBadge && (
							<Chip size="small" label={vitalBadge.label} color={vitalBadge.color} variant="outlined" sx={{ height: 18, fontSize: '0.58rem', fontWeight: 700 }} />
						)}

						{!isSemenSire && nodeData.completeness5g !== undefined && nodeData.completeness5g !== null && (
							<Chip size="small" label={`5G: ${nodeData.completeness5g}%`} variant="outlined" sx={{ height: 18, fontSize: '0.58rem', fontWeight: 700 }} />
						)}
					</Stack>
				</CardContent>
			</Card>

			<Handle
				type="source"
				position={Position.Bottom}
				style={{ width: 10, height: 10, background: accentColor, border: '2px solid #ffffff', bottom: -5, zIndex: 10 }}
			/>
		</Box>
	);
}

export default memo(CattleNode);
