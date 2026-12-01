import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Alert, Box, Breadcrumbs, Button, CircularProgress, Link, Stack, Typography, useTheme } from '@mui/material';
import FusePageSimple from '@fuse/core/FusePageSimple';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useDescendants, usePedigree } from '@/features/genetics/hooks';
import MatingAdvisorDialog from '../components/pedigree/MatingAdvisorDialog';
import PedigreeBracketViewer from '../components/pedigree/PedigreeBracketViewer';
import { formatNodeTag } from '../components/pedigree/pedigreeRiskTheme';

export default function CaravanPedigreeDetailView() {
	const { caravanId } = useParams<{ caravanId: string }>();
	const navigate = useNavigate();
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const parsedId = caravanId ? parseInt(caravanId, 10) : null;
	const targetId = parsedId && !Number.isNaN(parsedId) ? parsedId : null;

	const { data: pedigree, isLoading, isError } = usePedigree(targetId, 3);
	const { data: descendantsData, isLoading: isLoadingDescendants } = useDescendants(targetId, 2);

	const [matingAdvisorOpen, setMatingAdvisorOpen] = useState(false);

	const animal = pedigree?.animal;
	const titleTag = animal ? formatNodeTag(animal.identification, animal.label) : `#${caravanId ?? ''}`;

	return (
		<FusePageSimple
			header={
				<Box sx={{ p: { xs: 2, md: 3 }, borderBottom: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'background.paper' : '#ffffff' }}>
					<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
						<Breadcrumbs separator={<FuseSvgIcon size={14}>heroicons-outline:chevron-right</FuseSvgIcon>}>
							<Link
								underline="hover"
								color="inherit"
								onClick={() => navigate('/gestation/pedigree')}
								sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem', fontWeight: 600 }}
							>
								<FuseSvgIcon size={16}>heroicons-outline:arrows-pointing-in</FuseSvgIcon>
								Pedigree y Genealogía
							</Link>
							<Typography color="text.primary" sx={{ fontSize: '0.8rem', fontWeight: 800 }}>
								{titleTag}
							</Typography>
						</Breadcrumbs>

						<Button
							variant="outlined"
							size="small"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-left</FuseSvgIcon>}
							onClick={() => navigate('/gestation/pedigree')}
							sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '4px' }}
						>
							Volver a Lista
						</Button>
					</Stack>

					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
						<Box>
							<Stack direction="row" spacing={1.5} alignItems="center">
								<Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '-0.5px' }}>
									Ficha de Consanguinidad y Árbol 3G
								</Typography>
								<Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 900, color: 'primary.main' }}>
									{titleTag}
								</Typography>
							</Stack>
							<Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
								Evaluación genealógica, linaje sanguíneo, ancestros comunes y descendencia registrada.
							</Typography>
						</Box>

						<Button
							variant="contained"
							color="warning"
							size="small"
							disabled={!animal}
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:sparkles</FuseSvgIcon>}
							onClick={() => setMatingAdvisorOpen(true)}
							sx={{ textTransform: 'none', fontWeight: 800, borderRadius: '4px', boxShadow: 'none' }}
						>
							Simular Cruza
						</Button>
					</Stack>
				</Box>
			}
			content={
				<Box sx={{ p: { xs: 2, md: 3 } }}>
					{isLoading ? (
						<Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 360, gap: 2 }}>
							<CircularProgress size={36} color="primary" />
							<Typography variant="body2" color="text.secondary">
								Consultando árbol genealógico y consanguinidad...
							</Typography>
						</Box>
					) : isError || !pedigree ? (
						<Alert severity="error" sx={{ borderRadius: '6px' }}>
							No se pudo cargar la genealogía de este animal en la empresa activa.
						</Alert>
					) : (
						<PedigreeBracketViewer
							pedigree={pedigree}
							descendantsData={descendantsData}
							isLoadingDescendants={isLoadingDescendants}
							onSelectCaravan={(nextId) => navigate(`/gestation/pedigree/${nextId}`)}
							onOpenMatingAdvisor={() => setMatingAdvisorOpen(true)}
							onViewInGraph={(id) => navigate(`/gestation/pedigree/grafo?caravanId=${id}`)}
						/>
					)}

					<MatingAdvisorDialog
						open={matingAdvisorOpen}
						onClose={() => setMatingAdvisorOpen(false)}
						initialDamId={animal?.sex === 'H' ? animal.id : null}
						initialSireId={animal?.sex === 'M' ? animal.id : null}
					/>
				</Box>
			}
		/>
	);
}
