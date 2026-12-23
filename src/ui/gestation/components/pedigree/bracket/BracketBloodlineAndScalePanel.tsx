import {
	Box,
	Button,
	Chip,
	LinearProgress,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography,
	alpha,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PedigreeResponse } from '@/core/genetics';
import { traceTargetFromCommonAncestor, type TraceTarget } from './bracketTreeModel';

interface BracketBloodlineAndScalePanelProps {
	pedigree: PedigreeResponse;
	onTraceAncestor: (target: TraceTarget) => void;
	onSelectCaravan: (id: number) => void;
}

const formatGenList = (gens: number[]) =>
	gens.map((g) => (g === 1 ? '1ª Gen' : g === 2 ? '2ª Gen' : g === 3 ? '3ª Gen' : `${g}ª Gen`)).join(' y ');

export default function BracketBloodlineAndScalePanel({
	pedigree,
	onTraceAncestor,
	onSelectCaravan,
}: BracketBloodlineAndScalePanelProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const { inbreeding, bloodline, completeness } = pedigree;
	const risk = inbreeding.risk;

	const scaleCards = [
		{
			active: risk === 'NONE' || risk === 'VERY_LOW',
			color: '#22c55e',
			bg: isDark ? 'rgba(34, 197, 94, 0.08)' : '#f0fdf4',
			chipBg: '#dcfce7',
			chipColor: '#166534',
			range: '0% – 3.125%',
			title: 'Exogamia / Muy Bajo',
			desc: 'Sin parentesco cercano comprobado (con ambos padres registrados). Máximo vigor híbrido y fertilidad.',
		},
		{
			active: risk === 'MODERATE',
			color: '#ca8a04',
			bg: isDark ? 'rgba(202, 138, 4, 0.10)' : '#fefce8',
			chipBg: '#fef9c3',
			chipColor: '#854d0e',
			range: '3.125% – 6.25%',
			title: 'Moderado (Primos)',
			desc: 'Parentesco equivalente a primos hermanos. Aceptable para rodeo general; rotar toros en próximos servicios.',
		},
		{
			active: risk === 'HIGH',
			color: '#ea580c',
			bg: isDark ? 'rgba(234, 88, 12, 0.10)' : '#fff7ed',
			chipBg: '#ffedd5',
			chipColor: '#c2410c',
			range: '6.25% – 12.5%',
			title: 'Alerta (Medios Hermanos)',
			desc: 'Comienza la depresión endogámica: merma de peso al destete y mayor pérdida embrionaria.',
		},
		{
			active: risk === 'CRITICAL',
			color: '#ef4444',
			bg: isDark ? 'rgba(239, 68, 68, 0.12)' : '#fef2f2',
			chipBg: '#fee2e2',
			chipColor: '#991b1b',
			range: '> 12.5% (Crítico)',
			title: 'Peligro (Padre × Hija)',
			desc: 'Endogamia severa. Fijación de taras genéticas recesivas. No retener para reproducción.',
		},
	];

	return (
		<Paper elevation={0} variant="outlined" sx={{ p: 3, mb: 2.5, borderRadius: '6px', bgcolor: 'background.paper' }}>
			<Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 2, textTransform: 'uppercase', fontSize: '0.76rem', color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
				<FuseSvgIcon size={18}>heroicons-outline:book-open</FuseSvgIcon>
				Linaje Sanguíneo y Escala de Consanguinidad
			</Typography>

			{/* Bloodline & Breed Composition Summary */}
			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' }, gap: 2, mb: 2.5 }}>
				<Paper variant="outlined" sx={{ p: 2, borderRadius: '6px' }}>
					<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
						Composición Racial Observada ({bloodline.known_blood_pct}% sangre conocida)
					</Typography>
					<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
						{bloodline.breed_composition.breakdown.map((b) => (
							<Chip key={b.breed} size="small" label={`${b.breed}: ${b.pct}%`} color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
						))}
						{bloodline.breed_composition.unknown_pct > 0 && (
							<Chip size="small" label={`Sin dato / desconocido: ${bloodline.breed_composition.unknown_pct}%`} sx={{ fontWeight: 600 }} />
						)}
					</Stack>
					<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
						Completitud 5G: {completeness.index_5g}% · Profundidad máxima conocida: {completeness.max_depth_known}G
					</Typography>
				</Paper>

				<Paper variant="outlined" sx={{ p: 2, borderRadius: '6px' }}>
					<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
						Ancestros Fundadores ({bloodline.founders.length})
					</Typography>
					{bloodline.founders.length === 0 ? (
						<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
							Sin fundadores registrados en la empresa.
						</Typography>
					) : (
						<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
							{bloodline.founders.slice(0, 8).map((f, idx) => (
								<Chip
									key={`${f.node_type}-${f.id ?? f.semen_sire_id ?? idx}`}
									size="small"
									clickable={f.node_type === 'CARAVAN' && f.id !== null}
									onClick={() => f.node_type === 'CARAVAN' && f.id && onSelectCaravan(f.id)}
									label={`${f.identification ? `#${f.identification}` : f.label} (${f.blood_share_pct}%)`}
									variant="outlined"
									sx={{ fontWeight: 700, fontSize: '0.7rem' }}
								/>
							))}
						</Stack>
					)}
				</Paper>
			</Box>

			{/* 4 Risk Scale Cards */}
			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: inbreeding.common_ancestors.length > 0 ? 3 : 0 }}>
				{scaleCards.map((card) => (
					<Paper
						key={card.title}
						elevation={0}
						sx={{
							p: 2,
							borderRadius: '6px',
							border: '1.5px solid',
							borderColor: card.active ? card.color : 'divider',
							borderTop: `4px solid ${card.color}`,
							bgcolor: card.active ? card.bg : 'background.paper',
						}}
					>
						<Chip size="small" label={card.range} sx={{ fontWeight: 900, bgcolor: card.chipBg, color: card.chipColor, height: 20, mb: 1 }} />
						<Typography variant="subtitle2" sx={{ fontWeight: 800, color: card.chipColor }}>{card.title}</Typography>
						<Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5, lineHeight: 1.3 }}>
							{card.desc}
						</Typography>
					</Paper>
				))}
			</Box>

			{/* Common Ancestors Breakdown */}
			{inbreeding.common_ancestors.length > 0 && (
				<Box>
					<Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, fontSize: '0.78rem', textTransform: 'uppercase', color: 'text.secondary' }}>
						Desglose de Ancestros Comunes (Total Fx: {inbreeding.f ?? 0}%)
					</Typography>
					<TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '4px' }}>
						<Table size="small">
							<TableHead sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8f9fa' }}>
								<TableRow>
									<TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase' }}>Ancestro Repetido</TableCell>
									<TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase' }}>Línea Paterna</TableCell>
									<TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase' }}>Línea Materna</TableCell>
									<TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase', minWidth: 140 }}>Aporte</TableCell>
									<TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase', textAlign: 'center' }}>Ruta</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{inbreeding.common_ancestors.map((ca, idx) => {
									const target = traceTargetFromCommonAncestor(ca);
									return (
										<TableRow key={`${ca.node_type}-${ca.id ?? ca.semen_sire_id ?? idx}`} hover>
											<TableCell sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.82rem' }}>
												{ca.identification ? `#${ca.identification}` : ca.label}
												{ca.node_type === 'SEMEN_SIRE' && ' (Semen)'}
											</TableCell>
											<TableCell>
												<Chip size="small" label={formatGenList(ca.paternal_generations)} sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: alpha('#0284c7', 0.1), color: '#0284c7' }} />
											</TableCell>
											<TableCell>
												<Chip size="small" label={formatGenList(ca.maternal_generations)} sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: alpha('#db2777', 0.1), color: '#db2777' }} />
											</TableCell>
											<TableCell>
												<Stack direction="row" spacing={1} alignItems="center">
													<Box sx={{ flex: 1 }}>
														<LinearProgress
															variant="determinate"
															value={Math.min((ca.contribution / (inbreeding.f || 1)) * 100, 100)}
															sx={{ height: 6, borderRadius: '3px', bgcolor: 'divider', '& .MuiLinearProgress-bar': { bgcolor: '#ea580c' } }}
														/>
													</Box>
													<Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.78rem', color: '#c2410c', minWidth: 48 }}>
														+{ca.contribution}%
													</Typography>
												</Stack>
											</TableCell>
											<TableCell sx={{ textAlign: 'center' }}>
												{target && (
													<Button
														size="small"
														variant="outlined"
														color="warning"
														startIcon={<FuseSvgIcon size={14}>heroicons-outline:map</FuseSvgIcon>}
														onClick={() => onTraceAncestor(target)}
														sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.68rem', py: 0.2, px: 1 }}
													>
														Ver Ruta
													</Button>
												)}
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					</TableContainer>
				</Box>
			)}
		</Paper>
	);
}
