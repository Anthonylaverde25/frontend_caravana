import { Typography } from '@mui/material';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';

interface RemoveBoundaryDialogProps {
	paddockName: string | null;
	pending: boolean;
	onClose: () => void;
	onConfirm: () => void;
}

/** Asked because this delivery has no screen to bring a previous version back. */
export default function RemoveBoundaryDialog({ paddockName, pending, onClose, onConfirm }: RemoveBoundaryDialogProps) {
	return (
		<CatalogDialogFrame
			open={paddockName !== null}
			title="Borrar contorno"
			onClose={onClose}
			onSubmit={onConfirm}
			submitLabel="Borrar contorno"
			pending={pending}
			maxWidth="xs"
		>
			<Typography variant="body2">
				¿Borrar el contorno de {paddockName}? El potrero y sus hectáreas declaradas no cambian.
			</Typography>
		</CatalogDialogFrame>
	);
}
