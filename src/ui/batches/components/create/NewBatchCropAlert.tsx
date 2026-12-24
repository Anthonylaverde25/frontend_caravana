import { Alert } from '@mui/material';
import { forageNames } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { standingCrop } from '@/core/paddocks/domain/rules/paddockMapRules';
import type { NewBatchPaddock } from './newBatchPaddock';

/** The batch is born empty, so it warns about the animals that will enter it. It never blocks. */
export default function NewBatchCropAlert({ paddock }: { paddock: NewBatchPaddock }) {
	const crop = standingCrop(paddock);

	if (!crop) return null;

	const plants = forageNames(crop);

	return (
		<Alert
			severity="warning"
			sx={{ fontSize: 'support', py: 0.5 }}
		>
			{`${paddock.name} tiene un cultivo para cosecha${plants ? ` (${plants})` : ''}: los animales que entren a este lote se lo van a comer.`}
		</Alert>
	);
}
