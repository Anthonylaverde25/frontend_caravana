import { Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import type { SexSplitCategory } from './weighingSexRows';

interface SexTogetherOptionsProps {
	categories: SexSplitCategory[];
	together: Set<string>;
	onToggle: (categoryKey: string, together: boolean) => void;
}

/**
 * A category of both sexes (Ternero) is weighed one row per sex by default: males and females wean
 * at different weights. When they went through together, one row covers both.
 */
export function SexTogetherOptions({ categories, together, onToggle }: SexTogetherOptionsProps) {
	if (categories.length === 0) return null;

	return (
		<Stack
			spacing={0.25}
			sx={{ mb: 1 }}
		>
			{categories.map((category) => (
				<FormControlLabel
					key={category.key}
					control={
						<Checkbox
							size="small"
							checked={together.has(category.key)}
							onChange={(e) => onToggle(category.key, e.target.checked)}
						/>
					}
					label={
						<Typography variant="body2">
							<b>{category.name}</b>: machos y hembras se pesaron juntos
						</Typography>
					}
					sx={{ mr: 0 }}
				/>
			))}
		</Stack>
	);
}
