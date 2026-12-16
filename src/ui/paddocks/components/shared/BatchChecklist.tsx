import { Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';

interface BatchChecklistProps {
	title: string;
	batches: { id: number; name: string; heads: number }[];
	selected: number[];
	onChange: (ids: number[]) => void;
	error?: string;
}

/** Batches to mark for an operation that takes several together. */
export default function BatchChecklist({ title, batches, selected, onChange, error }: BatchChecklistProps) {
	const toggle = (id: number) =>
		onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

	return (
		<Stack spacing={0.5}>
			<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary' }}>{title}</Typography>
			<Stack sx={{ maxHeight: 300, overflowY: 'auto' }}>
				{batches.map((b) => (
					<FormControlLabel
						key={b.id}
						control={
							<Checkbox
								size="small"
								checked={selected.includes(b.id)}
								onChange={() => toggle(b.id)}
							/>
						}
						label={
							<Typography sx={{ fontSize: '0.85rem' }}>
								{`${b.name} · ${b.heads > 0 ? `${b.heads} cab.` : 'vacío'}`}
							</Typography>
						}
					/>
				))}
			</Stack>
			{error && <Typography sx={{ fontSize: '0.75rem', color: 'error.main' }}>{error}</Typography>}
		</Stack>
	);
}
