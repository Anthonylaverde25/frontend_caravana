import { Typography } from '@mui/material';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface DiscardDrawingDialogProps {
	open: boolean;
	onKeep: () => void;
	onDiscard: () => void;
}

/** Leaving an outline that was not saved: the producer says whether it is lost. */
export default function DiscardDrawingDialog({ open, onKeep, onDiscard }: DiscardDrawingDialogProps) {
	return (
		<CatalogDialogFrame
			open={open}
			title="Dibujo sin guardar"
			onClose={onKeep}
			onSubmit={onDiscard}
			submitLabel="Descartar"
			maxWidth="xs"
		>
			<Typography variant="body2">El contorno que estás dibujando no se guardó. ¿Lo descartás?</Typography>
		</CatalogDialogFrame>
	);
}
