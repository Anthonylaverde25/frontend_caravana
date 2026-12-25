import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';

interface SegmentedFilterProps<V extends string | number> {
	value: V;
	options: { value: V; label: string; count: number }[];
	onChange: (value: V) => void;
	ariaLabel: string;
}

/** A filter with few answers, all in sight with their counts. On a phone it slides sideways. */
export default function SegmentedFilter<V extends string | number>({
	value,
	options,
	onChange,
	ariaLabel
}: SegmentedFilterProps<V>) {
	return (
		<Box sx={{ minWidth: 0, maxWidth: '100%', overflowX: 'auto', scrollbarWidth: 'none' }}>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={value}
				onChange={(_, next: V | null) => next !== null && onChange(next)}
				aria-label={ariaLabel}
				sx={{
					'& .MuiToggleButton-root': {
						textTransform: 'none',
						fontSize: 'support',
						fontWeight: 600,
						px: 1.5,
						gap: 0.75,
						whiteSpace: 'nowrap',
						'&.Mui-selected, &.Mui-selected:hover': { color: 'primary.main', bgcolor: 'primary.soft' }
					}
				}}
			>
				{options.map((option) => (
					<ToggleButton
						key={option.value}
						value={option.value}
					>
						{option.label}
						<Box
							component="span"
							sx={{ fontVariantNumeric: 'tabular-nums' }}
						>
							{option.count}
						</Box>
					</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Box>
	);
}
