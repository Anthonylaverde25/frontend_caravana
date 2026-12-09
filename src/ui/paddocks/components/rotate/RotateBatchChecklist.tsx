import { Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';

interface RotateBatchChecklistProps {
	batches: PaddockOccupant[];
	selected: number[];
	onChange: (ids: number[]) => void;
	error?: string;
}

/** The batches in the paddock, all marked: unmark the ones that stay. */
export default function RotateBatchChecklist({ batches, selected, onChange, error }: RotateBatchChecklistProps) {
	const toggle = (id: number) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

	return (
		<Stack spacing={0.5}>
			<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary' }}>Lotes que rotan</Typography>
			{batches.map((b) => (
				<FormControlLabel
					key={b.id}
					control={<Checkbox size="small" checked={selected.includes(b.id)} onChange={() => toggle(b.id)} />}
					label={<Typography sx={{ fontSize: '0.85rem' }}>{`${b.name} · ${b.heads} cab.`}</Typography>}
				/>
			))}
			{error && <Typography sx={{ fontSize: '0.75rem', color: 'error.main' }}>{error}</Typography>}
		</Stack>
	);
}
