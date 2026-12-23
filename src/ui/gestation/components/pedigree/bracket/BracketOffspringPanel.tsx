import {
	Alert,
	Avatar,
	Box,
	Button,
	Chip,
	CircularProgress,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingBadge, type DescendantsResponse, type PedigreeAnimal } from '@/core/genetics';
import { formatNodeTag, getRiskPalette, getVitalStatusBadge } from '../pedigreeRiskTheme';

interface BracketOffspringPanelProps {
	animal: PedigreeAnimal;
	descendantsData: DescendantsResponse | undefined;
	isLoading: boolean;
	onSelectCaravan: (id: number) => void;
}

export default function BracketOffspringPanel({
	animal,
	descendantsData,
	isLoading,
	onSelectCaravan,
}: BracketOffspringPanelProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const descendants = descendantsData?.descendants ?? [];
	const summary = descendantsData?.summary;

	return (
		<Paper elevation={0} variant="outlined" sx={{ p: 2, borderRadius: '6px', bgcolor: 'background.paper' }}>
			<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }} flexWrap="wrap" gap={1}>
				<Stack direction="row" spacing={1} alignItems="center">
					<Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText', width: 28, height: 28 }}>🐮</Avatar>
					<Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
						Descendencia Registrada ({formatNodeTag(animal.identification, animal.label)})
					</Typography>
				</Stack>

				<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
					<Chip
						label={`${summary?.children_total ?? descendants.length} Hijos (${summary?.children_in_herd ?? 0} en rodeo)`}
						size="small"
						color="primary"
						variant="outlined"
						sx={{ fontWeight: 700 }}
					/>
					{(summary?.grandchildren_total ?? 0) > 0 && (
						<Chip label={`${summary!.grandchildren_total} Nietos`} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
					)}
					{(summary?.pending_paternity_as_candidate_count ?? 0) > 0 && (
						<Chip
							label={`${summary!.pending_paternity_as_candidate_count} paternidad(es) pend.`}
							size="small"
							color="info"
							variant="outlined"
							sx={{ fontWeight: 700 }}
						/>
					)}
				</Stack>
			</Stack>

			{(summary?.pending_paternity_as_candidate_count ?? 0) > 0 && (
				<Alert severity="info" sx={{ mb: 2, fontSize: '0.78rem', py: 0.5, borderRadius: '6px' }}>
					Figura como toro candidato en {summary!.pending_paternity_as_candidate_count} cría(s) con paternidad aún sin confirmar.
				</Alert>
			)}

			{isLoading ? (
				<Box sx={{ p: 4, display: 'flex', justifyContent: 'center', gap: 1.5 }}>
					<CircularProgress size={22} />
					<Typography variant="body2" color="text.secondary">Cargando descendencia...</Typography>
				</Box>
			) : descendants.length === 0 ? (
				<Box sx={{ p: 4, textAlign: 'center', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc', borderRadius: '4px' }}>
					<Typography variant="body2" color="text.secondary">
						No hay crías nacidas vivas registradas con {formatNodeTag(animal.identification, animal.label)} como progenitor.
					</Typography>
				</Box>
			) : (
				<TableContainer sx={{ maxHeight: 360 }}>
					<Table size="small" stickyHeader sx={{ borderCollapse: 'collapse' }}>
						<TableHead>
							<TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc' }}>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase' }}>Cría</TableCell>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase' }}>Gen / Ruta</TableCell>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase' }}>Categoría / Raza</TableCell>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase' }}>Otro Progenitor</TableCell>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase' }}>Consanguinidad (Fx)</TableCell>
								<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase', textAlign: 'center' }}>Acción</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{descendants.map((child) => {
								const isChildMale = child.sex === 'M';
								const vitalBadge = getVitalStatusBadge(child.status);
								const palette = getRiskPalette(child.inbreeding.risk, isDark);

								return (
									<TableRow key={child.id} hover>
										<TableCell>
											<Stack direction="row" spacing={1} alignItems="center">
												<Avatar sx={{ width: 22, height: 22, fontSize: '0.65rem', fontWeight: 800, bgcolor: isChildMale ? '#0284c7' : '#db2777', color: '#ffffff' }}>
													{isChildMale ? '♂' : '♀'}
												</Avatar>
												<Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.82rem' }}>
													{formatNodeTag(child.identification, child.label)}
												</Typography>
												{vitalBadge && (
													<Chip size="small" label={vitalBadge.label} color={vitalBadge.color} variant="outlined" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700 }} />
												)}
											</Stack>
										</TableCell>

										<TableCell>
											<Chip size="small" label={`${child.generation}G (${child.tree_path})`} variant="outlined" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
										</TableCell>

										<TableCell>
											<Typography variant="body2" sx={{ fontSize: '0.78rem' }}>
												{child.category || 'Cría'} • {child.breed || 'Sin raza'}
											</Typography>
										</TableCell>

										<TableCell>
											{child.mate ? (
												<Chip
													size="small"
													clickable={child.mate.node_type === 'CARAVAN' && child.mate.id !== null}
													onClick={() => child.mate?.node_type === 'CARAVAN' && child.mate.id && onSelectCaravan(child.mate.id)}
													label={`${formatNodeTag(child.mate.identification, child.mate.label)}${child.mate.node_type === 'SEMEN_SIRE' ? ' (Semen)' : ''}`}
													sx={{ fontWeight: 700, fontSize: '0.7rem' }}
												/>
											) : (
												<Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
													— No registrado
												</Typography>
											)}
										</TableCell>

										<TableCell>
											<Chip
												size="small"
												label={formatInbreedingBadge(child.inbreeding.f, child.inbreeding.risk)}
												sx={{ fontWeight: 700, fontSize: '0.68rem', height: 20, bgcolor: palette.bg, color: palette.text, border: '1px solid', borderColor: palette.border }}
											/>
										</TableCell>

										<TableCell sx={{ textAlign: 'center' }}>
											<Button
												size="small"
												onClick={() => onSelectCaravan(child.id)}
												startIcon={<FuseSvgIcon size={14}>heroicons-outline:arrows-pointing-in</FuseSvgIcon>}
												sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.72rem' }}
											>
												Enfocar
											</Button>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</TableContainer>
			)}
		</Paper>
	);
}
