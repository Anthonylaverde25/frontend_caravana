import React from 'react';
import { Alert, Button } from '@mui/material';

interface NotWeighedBarProps {
	/** Calves without a weight and not yet declared not weighed. */
	missing: number;
	/** Calves declared not weighed. */
	notWeighed: number;
	onMarkMissing: () => void;
}

/**
 * Above a grid of calves to wean: how many still need their weight, and the one click that declares
 * them not weighed (no scale at the chute). Every calf goes with its weight or with that declaration.
 */
export const NotWeighedBar: React.FC<NotWeighedBarProps> = ({ missing, notWeighed, onMarkMissing }) => {
	if (missing === 0 && notWeighed === 0) {
		return null;
	}

	return (
		<Alert
			severity={missing > 0 ? 'warning' : 'info'}
			sx={{ fontSize: '0.8rem', py: 0.5, mb: 1.5, alignItems: 'center' }}
			action={
				missing > 0 ? (
					<Button
						size="small"
						onClick={onMarkMissing}
						sx={{ fontWeight: 600, textTransform: 'none' }}
					>
						Marcar que no se pesaron ({missing})
					</Button>
				) : undefined
			}
		>
			{missing > 0
				? `${missing} ${missing === 1 ? 'cría no tiene' : 'crías no tienen'} peso. El peso al destete es el dato clave de la cría: cargalo, o marcá las que no se pesaron.`
				: `${notWeighed} ${notWeighed === 1 ? 'cría va' : 'crías van'} sin pesar: ${notWeighed === 1 ? 'queda pendiente' : 'quedan pendientes'} de pesar después del destete.`}
		</Alert>
	);
};

export default NotWeighedBar;
