import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
	Avatar,
	Box,
	Chip,
	IconButton,
	InputAdornment,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Tooltip,
	Typography,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { animalLabel, searchableTag } from '@/core/caravans/domain/services/animalLabel';
import { formatInbreedingBadge, type InbreedingListItem } from '@/core/genetics';
import { getRiskPalette } from '@/ui/gestation/components/pedigree/pedigreeRiskTheme';
import { CaravanWeightDialog, type CaravanToWeigh } from '@/ui/weighing/components/caravan-weight/CaravanWeightDialog';

interface ReserveCaravanDataTableProps {
	caravans: Caravan[];
	inbreedingByCaravanId: Map<number, InbreedingListItem>;
}

export default function ReserveCaravanDataTable({
	caravans,
	inbreedingByCaravanId,
}: ReserveCaravanDataTableProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const navigate = useNavigate();

	const [searchTerm, setSearchTerm] = useState('');
	const [selectedSexFilter, setSelectedSexFilter] = useState<'ALL' | 'M' | 'H'>('ALL');
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(15);
	const [weighing, setWeighing] = useState<CaravanToWeigh | null>(null);

	const headerBg = isDark ? theme.palette.background.default : '#f8f9fa';
	const zebraBg = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.015)';

	const filteredCaravans = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		return caravans.filter((c) => {
			const matchesSearch =
				q === '' ||
				searchableTag(c).includes(q) ||
				(c.category || '').toLowerCase().includes(q) ||
				(c.breed || '').toLowerCase().includes(q);
			if (!matchesSearch) return false;
			if (selectedSexFilter === 'M') return c.sex === 'M';
			if (selectedSexFilter === 'H') return c.sex === 'H';
			return true;
		});
	}, [caravans, searchTerm, selectedSexFilter]);

	const paginatedCaravans = useMemo(() => {
		const start = page * rowsPerPage;
		return filteredCaravans.slice(start, start + rowsPerPage);
	}, [filteredCaravans, page, rowsPerPage]);

	const headerCellStyle = {
		py: 1.5,
		px: 2,
		fontSize: '0.72rem',
		fontWeight: 800,
		textTransform: 'uppercase' as const,
		color: theme.palette.text.secondary,
		borderBottom: 1,
		borderRight: 1,
		borderColor: theme.palette.divider,
		whiteSpace: 'nowrap' as const,
		letterSpacing: '0.5px',
	};

	const bodyCellStyle = {
		px: 2,
		py: 1.2,
		borderRight: 1,
		borderBottom: 1,
		borderColor: theme.palette.divider,
	};

	return (
		<Box sx={{ width: '100%' }}>
			<Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} spacing={2} sx={{ mb: 2 }}>
				<TextField
					size="small"
					placeholder="Buscar por identificación, categoría o raza..."
					value={searchTerm}
					onChange={(e) => {
						setSearchTerm(e.target.value);
						setPage(0);
					}}
					sx={{ minWidth: { xs: '100%', md: 360 } }}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18} color="disabled">heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						),
					}}
				/>

				<Stack direction="row" spacing={1} flexWrap="wrap">
					<Chip label={`Todos (${caravans.length})`} size="small" clickable color={selectedSexFilter === 'ALL' ? 'primary' : 'default'} variant={selectedSexFilter === 'ALL' ? 'filled' : 'outlined'} onClick={() => { setSelectedSexFilter('ALL'); setPage(0); }} sx={{ fontWeight: 700, fontSize: '0.72rem' }} />
					<Chip label={`Hembras ♀ (${caravans.filter((c) => c.sex === 'H').length})`} size="small" clickable color={selectedSexFilter === 'H' ? 'secondary' : 'default'} variant={selectedSexFilter === 'H' ? 'filled' : 'outlined'} onClick={() => { setSelectedSexFilter('H'); setPage(0); }} sx={{ fontWeight: 700, fontSize: '0.72rem' }} />
					<Chip label={`Machos ♂ (${caravans.filter((c) => c.sex === 'M').length})`} size="small" clickable color={selectedSexFilter === 'M' ? 'info' : 'default'} variant={selectedSexFilter === 'M' ? 'filled' : 'outlined'} onClick={() => { setSelectedSexFilter('M'); setPage(0); }} sx={{ fontWeight: 700, fontSize: '0.72rem' }} />
				</Stack>
			</Stack>

			<Paper elevation={0} sx={{ border: 1, borderColor: theme.palette.divider, borderRadius: '6px', overflow: 'hidden', bgcolor: 'background.paper' }}>
				<TableContainer sx={{ maxHeight: 620 }}>
					<Table stickyHeader sx={{ minWidth: 1000, borderCollapse: 'collapse' }}>
						<TableHead>
							<TableRow sx={{ bgcolor: headerBg }}>
								<TableCell sx={{ ...headerCellStyle, width: 48, textAlign: 'center' }}>#</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 190 }}>Caravana / Animal</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 110 }}>Sexo</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Categoría</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Raza</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 100, textAlign: 'center' }}>Dentición</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Peso Registrado</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Estado Gestacional</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 190 }}>Consanguinidad (Fx)</TableCell>
								<TableCell sx={{ ...headerCellStyle, width: 110, textAlign: 'center', borderRight: 0 }}>Acciones</TableCell>
							</TableRow>
						</TableHead>

						<TableBody>
							{paginatedCaravans.map((c, index) => {
								const isEven = index % 2 === 1;
								const isMale = c.sex === 'M';
								const inbreedingItem = inbreedingByCaravanId.get(c.id);
								const risk = inbreedingItem?.risk ?? 'UNKNOWN';
								const palette = getRiskPalette(risk, isDark);

								return (
									<TableRow key={c.id} hover sx={{ bgcolor: isEven ? zebraBg : 'inherit', transition: 'background-color 0.15s ease' }}>
										<TableCell sx={{ ...bodyCellStyle, textAlign: 'center', color: 'text.secondary', fontSize: '0.75rem', fontWeight: 600 }}>
											{page * rowsPerPage + index + 1}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Stack direction="row" spacing={1.2} alignItems="center">
												<Avatar sx={{ width: 28, height: 28, bgcolor: isMale ? 'info.light' : 'secondary.light', color: isMale ? 'info.contrastText' : 'secondary.contrastText', fontSize: '0.7rem', fontWeight: 800 }}>
													{isMale ? '♂' : '♀'}
												</Avatar>
												<Box>
													<Typography sx={{ fontFamily: 'monospace', fontWeight: 800, color: 'primary.main', fontSize: '0.85rem', lineHeight: 1.1 }}>
														{c.identification ? `#${c.identification}` : animalLabel(c)}
													</Typography>
													<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block' }}>
														ID: {c.id}
													</Typography>
												</Box>
											</Stack>
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Chip size="small" label={isMale ? 'Macho ♂' : 'Hembra ♀'} sx={{ fontWeight: 800, fontSize: '0.68rem', height: 22 }} />
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem', textTransform: 'capitalize' }}>{c.category || 'Sin categoría'}</Typography>
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{c.breed || 'Sin raza'}</Typography>
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
											<Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{c.teeth !== undefined && c.teeth !== null ? `${c.teeth} D` : '—'}</Typography>
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											{c.entry_weight ? (
												<Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'secondary.main', fontSize: '0.82rem' }}>{c.entry_weight} kg</Typography>
											) : (
												<Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>Sin registro</Typography>
											)}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											{isMale ? (
												<Typography variant="caption" sx={{ color: 'text.disabled' }}>N/A (Macho)</Typography>
											) : c.active_gestation ? (
												<Chip size="small" label="Gestante" color="warning" sx={{ fontWeight: 800, fontSize: '0.68rem', height: 22 }} />
											) : (
												<Chip size="small" label="Vacía / Apta" variant="outlined" color="success" sx={{ fontWeight: 700, fontSize: '0.68rem', height: 22 }} />
											)}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Tooltip title={inbreedingItem?.risk_label ?? 'Consultando genealogía'} arrow>
												<Chip
													size="small"
													label={inbreedingItem ? formatInbreedingBadge(inbreedingItem.f, inbreedingItem.risk, inbreedingItem.f_min, inbreedingItem.f_max) : 'Sin datos'}
													sx={{ fontWeight: 700, fontSize: '0.68rem', height: 22, bgcolor: palette.bg, color: palette.text, border: '1px solid', borderColor: palette.border }}
												/>
											</Tooltip>
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, textAlign: 'center', borderRight: 0 }}>
											<Stack direction="row" spacing={0.5} justifyContent="center">
												<Tooltip title="Pesar">
													<IconButton size="small" color="success" aria-label="Pesar" onClick={() => setWeighing(c)} sx={{ p: 0.5 }}>
														<FuseSvgIcon size={18}>heroicons-outline:scale</FuseSvgIcon>
													</IconButton>
												</Tooltip>
												<Tooltip title="Ver en Árbol Genealógico">
													<IconButton size="small" color="primary" onClick={() => navigate(`/gestation/pedigree/${c.id}`)} sx={{ p: 0.5 }}>
														<FuseSvgIcon size={18}>heroicons-outline:chart-bar</FuseSvgIcon>
													</IconButton>
												</Tooltip>
												<Tooltip title="Ver Tabla General de Pedigree">
													<IconButton size="small" color="inherit" onClick={() => navigate('/gestation/pedigree')} sx={{ p: 0.5 }}>
														<FuseSvgIcon size={18}>heroicons-outline:academic-cap</FuseSvgIcon>
													</IconButton>
												</Tooltip>
											</Stack>
										</TableCell>
									</TableRow>
								);
							})}

							{paginatedCaravans.length === 0 && (
								<TableRow>
									<TableCell colSpan={10} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
										<Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
											No se encontraron animales con los filtros seleccionados
										</Typography>
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>

				<TablePagination
					rowsPerPageOptions={[10, 15, 25, 50]}
					component="div"
					count={filteredCaravans.length}
					rowsPerPage={rowsPerPage}
					page={page}
					onPageChange={(_, p) => setPage(p)}
					onRowsPerPageChange={(e) => {
						setRowsPerPage(parseInt(e.target.value, 10));
						setPage(0);
					}}
					labelRowsPerPage="Filas por página:"
					labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
					sx={{ borderTop: 1, borderColor: theme.palette.divider, bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : '#fafafa' }}
				/>
			</Paper>

			<CaravanWeightDialog open={weighing !== null} onClose={() => setWeighing(null)} caravan={weighing} />
		</Box>
	);
}
