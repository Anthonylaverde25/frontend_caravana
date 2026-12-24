import { Alert, FormControl, FormHelperText, InputLabel, MenuItem, Select, Stack } from '@mui/material';
import type { CategoryChangeBatchState } from './useCategoryChangeBatch';

interface ChangeCategoryBatchFieldProps {
	state: CategoryChangeBatchState;
	targetLabel: string;
}

const STAY = 'stay';

/**
 * "Pasan al lote": shown only when the batch of some animal does not receive the new category. It
 * offers the batches that do, or keeping them where they are (they stay out of their batch type).
 */
export function ChangeCategoryBatchField({ state, targetLabel }: ChangeCategoryBatchFieldProps) {
	if (!state.needed) return null;

	const { misfits, candidates, currentBatch, currentTypeName, choice, error } = state;
	const where = currentBatch
		? `«${currentBatch.name}»${currentTypeName ? ` es de ${currentTypeName} y` : ''} no recibe ${targetLabel}`
		: `Su lote no recibe ${targetLabel}`;
	const who = misfits.length === 1 ? 'Este animal puede' : `Estos ${misfits.length} animales pueden`;

	return (
		<Stack spacing={1}>
			<Alert
				severity="info"
				sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}
			>
				{`${where}. ${who} pasar a otro lote en el mismo paso.`}
			</Alert>
			<FormControl
				size="small"
				variant="filled"
				fullWidth
				error={Boolean(error)}
				sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } }}
			>
				<InputLabel id="change-category-batch-label">Pasan al lote</InputLabel>
				<Select
					labelId="change-category-batch-label"
					value={choice == null ? '' : String(choice)}
					onChange={(e) => state.choose(e.target.value === STAY ? 'stay' : Number(e.target.value))}
				>
					{candidates.map((batch) => (
						<MenuItem
							key={batch.id}
							value={String(batch.id)}
						>
							{batch.name}
						</MenuItem>
					))}
					<MenuItem value={STAY}>Dejarlos en su lote (quedan como pendiente)</MenuItem>
				</Select>
				<FormHelperText>
					{error ??
						(candidates.length === 0
							? `No hay un lote activo que reciba ${targetLabel}: creá uno desde Transferir, o dejalos en su lote.`
							: choice == null
								? 'Elegí el lote al que pasan, o dejalos en su lote.'
								: choice === 'stay'
									? 'Quedan en su lote como pendiente «fuera de tipo».'
									: 'Se cambia la categoría y se mueven juntos.')}
				</FormHelperText>
			</FormControl>
		</Stack>
	);
}
