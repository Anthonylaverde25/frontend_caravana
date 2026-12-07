import { useState, type DragEvent } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useLoadDocument } from '@/ui/ximon/hooks/useLoadDocument';
import { settingsSectionPath } from '@/ui/settings/config/settingsNavigation';
import CanvasSectionHeader from './CanvasSectionHeader';

/**
 * "Cargar una planilla de campo": drop or choose a photo/PDF; the sheet flow reads it. Blank sheets to
 * print live in Settings › Plantillas de trabajo.
 */
export function CanvasSheetDropSection() {
	const { openPicker, loadDocument, input } = useLoadDocument();
	const [dragging, setDragging] = useState(false);

	const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
		event.preventDefault();
		setDragging(false);
		const dropped = event.dataTransfer.files?.[0];

		if (dropped) loadDocument(dropped);
	};

	return (
		<Box
			component="section"
			sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
		>
			<CanvasSectionHeader
				icon="heroicons-outline:camera"
				title="Cargar una planilla de campo"
				action={
					<Link
						component={RouterLink}
						to={settingsSectionPath('work-templates')}
						underline="none"
						sx={{ fontSize: '0.8rem', fontWeight: 600 }}
					>
						Imprimir una en blanco
					</Link>
				}
			/>
			<ButtonBase
				onClick={openPicker}
				onDragOver={(event) => {
					event.preventDefault();
					setDragging(true);
				}}
				onDragLeave={() => setDragging(false)}
				onDrop={handleDrop}
				sx={{
					display: 'flex',
					justifyContent: 'flex-start',
					gap: 1.75,
					px: 2.5,
					py: 2.25,
					borderRadius: '8px',
					border: '1px dashed',
					borderColor: dragging ? 'primary.main' : 'text.disabled',
					bgcolor: dragging ? 'action.hover' : 'transparent',
					textAlign: 'left',
					'&:hover': { borderColor: 'text.secondary' }
				}}
			>
				<FuseSvgIcon
					size={22}
					sx={{ color: 'text.secondary' }}
				>
					heroicons-outline:arrow-up-tray
				</FuseSvgIcon>
				<Box>
					<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
						Arrastrá la foto o el PDF, o{' '}
						<Box
							component="span"
							sx={{ color: 'primary.main' }}
						>
							elegí un archivo
						</Box>
					</Typography>
					<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
						PNG, JPG, WEBP o PDF · XIMON detecta la planilla por el código impreso
					</Typography>
				</Box>
			</ButtonBase>
			{input}
			<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
				Ves lo que leyó al lado de la hoja, corregís lo que haga falta y recién ahí se guarda.
			</Typography>
		</Box>
	);
}

export default CanvasSheetDropSection;
