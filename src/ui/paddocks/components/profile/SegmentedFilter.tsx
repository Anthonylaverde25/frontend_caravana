import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

interface SegmentedFilterProps<T extends string> {
	/** What it chooses, for who does not see it. */
	label: string;
	value: T;
	options: { value: T; label: string }[];
	onChange: (value: T) => void;
}

/** A few exclusive choices side by side; the chosen one is filled. */
export default function SegmentedFilter<T extends string>(props: SegmentedFilterProps<T>) {
	const { label, value, options, onChange } = props;
	const strip = useActiveTabInView<HTMLDivElement>(value);

	return (
		<ToggleButtonGroup
			ref={strip}
			exclusive
			size="small"
			aria-label={label}
			value={value}
			onChange={(_, next: T | null) => next && onChange(next)}
			sx={{
				maxWidth: '100%',
				overflowX: 'auto',
				'& .MuiToggleButton-root': {
					flexShrink: 0,
					minHeight: { xs: 44, sm: 34 },
					px: 1.5,
					py: 0,
					fontSize: '0.8125rem',
					fontWeight: 500,
					textTransform: 'none',
					color: 'text.primary',
					'&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'text.primary', color: 'background.paper' }
				}
			}}
		>
			{options.map((option) => (
				<ToggleButton
					key={option.value}
					value={option.value}
				>
					{option.label}
				</ToggleButton>
			))}
		</ToggleButtonGroup>
	);
}
