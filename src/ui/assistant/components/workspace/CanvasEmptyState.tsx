import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { cascadeSx } from 'src/components/motion/entranceMotion';
import CanvasQueriesSection from './CanvasQueriesSection';
import CanvasSheetDropSection from './CanvasSheetDropSection';

interface CanvasEmptyStateProps {
	disabled: boolean;
	onPick: (prompt: string) => void;
	onOpenAll?: () => void;
	onOpenPrintables: () => void;
}

/** XIMON's start page: ask about the records or load a field sheet, one section under the other. */
export function CanvasEmptyState({ disabled, onPick, onOpenAll, onOpenPrintables }: CanvasEmptyStateProps) {
	return (
		<Box
			sx={{
				height: '100%',
				overflowY: 'auto',
				bgcolor: 'background.paper',
				display: 'flex',
				justifyContent: 'center',
				px: { xs: 2, sm: 4 },
				py: { xs: 4, sm: 7 }
			}}
		>
			<Box sx={{ width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 5 }}>
				<Box sx={cascadeSx({ block: 0 })}>
					<Typography sx={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3 }}>
						¿Qué querés hacer?
					</Typography>
					<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', mt: 0.5 }}>
						Escribí en el panel o empezá por uno de estos caminos.
					</Typography>
				</Box>

				<Box sx={cascadeSx({ block: 1 })}>
					<CanvasQueriesSection
						disabled={disabled}
						onPick={onPick}
						onOpenAll={onOpenAll}
					/>
				</Box>

				<Box sx={cascadeSx({ block: 2 })}>
					<CanvasSheetDropSection onOpenPrintables={onOpenPrintables} />
				</Box>

				<Typography
					sx={{
						pt: 2,
						borderTop: 1,
						borderColor: 'divider',
						fontSize: '0.75rem',
						color: 'text.secondary',
						...cascadeSx({ block: 3 })
					}}
				>
					Si la IA no está disponible, todo se sigue cargando desde el módulo de cada tarea (partos, tacto,
					ingresos…).
				</Typography>
			</Box>
		</Box>
	);
}

export default CanvasEmptyState;
