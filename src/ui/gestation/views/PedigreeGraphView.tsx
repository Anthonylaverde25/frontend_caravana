import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Box, CircularProgress, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useInbreedingList } from '@/features/genetics/hooks';
import MatingAdvisorDialog from '../components/pedigree/MatingAdvisorDialog';
import PedigreeFlowViewer from '../components/pedigree/PedigreeFlowViewer';

export default function PedigreeGraphView() {
	const [searchParams, setSearchParams] = useSearchParams();
	const paramId = searchParams.get('caravanId');
	const initialParamId = paramId ? parseInt(paramId, 10) : null;

	const [focusedCaravanId, setFocusedCaravanId] = useState<number | null>(
		initialParamId && !Number.isNaN(initialParamId) ? initialParamId : null
	);

	const { data: firstPage, isLoading: loadingDefault } = useInbreedingList(
		{ per_page: 1, in_herd_only: 1 },
		focusedCaravanId === null
	);

	useEffect(() => {
		if (focusedCaravanId === null && firstPage?.data?.[0]) {
			setFocusedCaravanId(firstPage.data[0].id);
		}
	}, [focusedCaravanId, firstPage]);

	const [matingAdvisorOpen, setMatingAdvisorOpen] = useState(false);
	const [advisorInitialDamId, setAdvisorInitialDamId] = useState<number | null>(null);
	const [advisorInitialSireId, setAdvisorInitialSireId] = useState<number | null>(null);

	const handleOpenMatingAdvisor = (id?: number, sex?: 'M' | 'H' | null) => {
		if (id && sex === 'H') {
			setAdvisorInitialDamId(id);
			setAdvisorInitialSireId(null);
		} else if (id && sex === 'M') {
			setAdvisorInitialSireId(id);
			setAdvisorInitialDamId(null);
		} else {
			setAdvisorInitialDamId(null);
			setAdvisorInitialSireId(null);
		}
		setMatingAdvisorOpen(true);
	};

	const handleChangeFocused = (id: number) => {
		setFocusedCaravanId(id);
		setSearchParams({ caravanId: String(id) }, { replace: true });
	};

	if (loadingDefault && focusedCaravanId === null) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: 2 }}>
				<CircularProgress />
				<Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
					Cargando grafo genealógico...
				</Typography>
			</Box>
		);
	}

	return (
		<ViewLayout
			title="Grafo Genealógico Interactivo"
			subtitle="Exploración visual de ascendencia (hasta 4G) y descendencia (hasta 2G) del animal enfocado."
			backUrl="/gestation/pedigree"
			backTitle="Volver a Tabla de Pedigree"
		>
			<PedigreeFlowViewer
				focusedCaravanId={focusedCaravanId}
				onChangeFocusedCaravanId={handleChangeFocused}
				onOpenMatingAdvisor={handleOpenMatingAdvisor}
			/>

			<MatingAdvisorDialog
				open={matingAdvisorOpen}
				onClose={() => setMatingAdvisorOpen(false)}
				initialDamId={advisorInitialDamId}
				initialSireId={advisorInitialSireId}
			/>
		</ViewLayout>
	);
}
