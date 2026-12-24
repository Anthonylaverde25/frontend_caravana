import { useEffect } from 'react';
import { Stack, Typography } from '@mui/material';
import { usePaddockForecast } from '@/features/paddocks/hooks/usePaddockForecast';
import PaddockSelect, { NO_PADDOCK } from './PaddockSelect';

/** Batch id → the paddock chosen for it ('' or NO_PADDOCK = none). */
export type DestinationPaddockChoices = Record<number, string>;

interface DestinationPaddockFieldProps {
	/** Existing batches about to receive animals. */
	destinationBatchIds: number[];
	value: DestinationPaddockChoices;
	onChange: (value: DestinationPaddockChoices) => void;
}

/**
 * "¿A qué potrero va?" in a confirmation, only for the destination batches that are in no paddock,
 * with their last paddock preselected. Leaving it empty keeps the batch in no paddock (P7).
 */
export default function DestinationPaddockField({ destinationBatchIds, value, onChange }: DestinationPaddockFieldProps) {
	const { data } = usePaddockForecast([], destinationBatchIds);
	const prompts = data?.prompts ?? [];

	useEffect(() => {
		if (prompts.length === 0) return;
		const seeded = { ...value };
		let changed = false;
		prompts.forEach((p) => {
			if (seeded[p.batchId] === undefined) {
				seeded[p.batchId] = p.lastPaddock ? String(p.lastPaddock.id) : '';
				changed = true;
			}
		});
		if (changed) onChange(seeded);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data]);

	if (prompts.length === 0) return null;

	return (
		<Stack spacing={1.5}>
			<Typography sx={{ fontSize: 'support', fontWeight: 600, color: 'text.secondary' }}>
				{prompts.length === 1 ? 'El lote destino no está en ningún potrero' : 'Estos lotes destino no están en ningún potrero'}
			</Typography>
			{prompts.map((p) => (
				<PaddockSelect
					key={p.batchId}
					label={`¿A qué potrero va ${p.batchName}?`}
					value={value[p.batchId] ?? ''}
					onChange={(v) => onChange({ ...value, [p.batchId]: v })}
					allowNone
					helperText={p.lastPaddock ? `Su último potrero fue ${p.lastPaddock.name}.` : 'Opcional: si no elegís, queda sin potrero.'}
				/>
			))}
		</Stack>
	);
}

/** The chosen paddocks, as [batchId, paddockId] pairs to write once the movement is confirmed. */
export function chosenPaddocks(choices: DestinationPaddockChoices): [number, number][] {
	return Object.entries(choices)
		.filter(([, v]) => v !== '' && v !== NO_PADDOCK)
		.map(([batchId, paddockId]) => [Number(batchId), Number(paddockId)]);
}
