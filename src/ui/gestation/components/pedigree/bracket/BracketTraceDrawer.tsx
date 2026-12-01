import {
	Avatar,
	Box,
	Button,
	Divider,
	Drawer,
	IconButton,
	Paper,
	Stack,
	Typography,
	alpha,
	useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PedigreeResponse } from '@/core/genetics';
import { findPathsToAncestor, formatSubjectTitle, type TraceTarget } from './bracketTreeModel';

interface BracketTraceDrawerProps {
	pedigree: PedigreeResponse;
	traceTarget: TraceTarget | null;
	onClose: () => void;
	onSelectCaravan: (id: number) => void;
}

export default function BracketTraceDrawer({
	pedigree,
	traceTarget,
	onClose,
	onSelectCaravan,
}: BracketTraceDrawerProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const paths = traceTarget ? findPathsToAncestor(pedigree, traceTarget.nodeKey) : { paternal: [], maternal: [] };
	const subjectTitle = formatSubjectTitle(pedigree.animal);

	return (
		<Drawer
			anchor="right"
			open={Boolean(traceTarget)}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: { xs: '100%', sm: 500 },
					p: 3,
					bgcolor: isDark ? 'background.paper' : '#fcfdfd',
				},
			}}
		>
			{traceTarget && (
				<Stack spacing={3}>
					<Stack direction="row" justifyContent="space-between" alignItems="center">
						<Stack direction="row" spacing={1.5} alignItems="center">
							<Avatar sx={{ bgcolor: '#ea580c', color: '#ffffff', width: 44, height: 44, borderRadius: '6px' }}>
								<FuseSvgIcon size={24}>heroicons-outline:map</FuseSvgIcon>
							</Avatar>
							<Box>
								<Typography variant="h6" sx={{ fontWeight: 900, fontFamily: 'monospace' }}>
									{traceTarget.label}
								</Typography>
								<Typography variant="caption" color="text.secondary">
									{traceTarget.category || 'Bovino'} {traceTarget.breed ? `• ${traceTarget.breed}` : ''} • Trazabilidad de Ancestro
								</Typography>
							</Box>
						</Stack>

						<IconButton size="small" onClick={onClose}>
							<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
						</IconButton>
					</Stack>

					<Divider />

					<Paper
						elevation={0}
						sx={{
							p: 2,
							borderRadius: '6px',
							bgcolor: isDark ? 'rgba(234, 88, 12, 0.12)' : '#fff7ed',
							border: '1px solid #fdba74',
						}}
					>
						<Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#c2410c' }}>
							Rutas desde {subjectTitle} hasta {traceTarget.label}
						</Typography>
						<Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.78rem', mt: 0.5, lineHeight: 1.4 }}>
							Cuando un ancestro aparece simultáneamente por la rama paterna y materna, aporta copias idénticas por descendencia a {subjectTitle}.
						</Typography>
					</Paper>

					<Stack spacing={2}>
						<Box>
							<Typography variant="caption" sx={{ fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
								<FuseSvgIcon size={16}>heroicons-outline:arrow-right-circle</FuseSvgIcon>
								1. Línea Paterna (del Padre ♂)
							</Typography>
							{paths.paternal.length === 0 ? (
								<Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
									— No se encontró ruta por la rama paterna en la profundidad visualizada.
								</Typography>
							) : (
								paths.paternal.map((path, pIdx) => (
									<Paper key={pIdx} variant="outlined" sx={{ p: 1.5, mb: 1, borderRadius: '6px', bgcolor: isDark ? 'rgba(2, 132, 199, 0.04)' : '#f0f9ff', borderColor: alpha('#0284c7', 0.3) }}>
										<Stack spacing={1}>
											{path.map((step, sIdx) => (
												<Stack key={step.key} direction="row" spacing={1} alignItems="center">
													<Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: sIdx === path.length - 1 ? '#ea580c' : sIdx === 0 ? 'text.secondary' : '#0284c7', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 900 }}>
														{sIdx + 1}
													</Box>
													<Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.8rem' }}>{step.label}</Typography>
													<Typography variant="caption" color="text.secondary">({step.roleLabel})</Typography>
												</Stack>
											))}
										</Stack>
									</Paper>
								))
							)}
						</Box>

						<Box>
							<Typography variant="caption" sx={{ fontWeight: 800, color: '#db2777', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
								<FuseSvgIcon size={16}>heroicons-outline:arrow-right-circle</FuseSvgIcon>
								2. Línea Materna (de la Madre ♀)
							</Typography>
							{paths.maternal.length === 0 ? (
								<Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
									— No se encontró ruta por la rama materna en la profundidad visualizada.
								</Typography>
							) : (
								paths.maternal.map((path, pIdx) => (
									<Paper key={pIdx} variant="outlined" sx={{ p: 1.5, mb: 1, borderRadius: '6px', bgcolor: isDark ? 'rgba(219, 39, 119, 0.04)' : '#fdf2f8', borderColor: alpha('#db2777', 0.3) }}>
										<Stack spacing={1}>
											{path.map((step, sIdx) => (
												<Stack key={step.key} direction="row" spacing={1} alignItems="center">
													<Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: sIdx === path.length - 1 ? '#ea580c' : sIdx === 0 ? 'text.secondary' : '#db2777', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 900 }}>
														{sIdx + 1}
													</Box>
													<Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.8rem' }}>{step.label}</Typography>
													<Typography variant="caption" color="text.secondary">({step.roleLabel})</Typography>
												</Stack>
											))}
										</Stack>
									</Paper>
								))
							)}
						</Box>
					</Stack>

					<Divider />

					<Stack direction="row" spacing={1.5} justifyContent="flex-end">
						{traceTarget.nodeType === 'CARAVAN' && traceTarget.id !== null && (
							<Button
								variant="outlined"
								onClick={() => {
									onSelectCaravan(traceTarget.id!);
									onClose();
								}}
								startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-pointing-in</FuseSvgIcon>}
								sx={{ textTransform: 'none', fontWeight: 700 }}
							>
								Enfocar Árbol en {traceTarget.label}
							</Button>
						)}
						<Button variant="contained" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 800 }}>
							Cerrar Ruta
						</Button>
					</Stack>
				</Stack>
			)}
		</Drawer>
	);
}
