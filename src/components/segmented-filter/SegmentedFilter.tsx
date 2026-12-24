import { Box, Button } from '@mui/material';

export interface SegmentedFilterOption<T extends string> {
	id: T;
	label: string;
	count: number;
	/** Said by the screen reader instead of the label and its count. */
	ariaLabel?: string;
}

interface SegmentedFilterProps<T extends string> {
	options: SegmentedFilterOption<T>[];
	/** Not one of the options when another control holds the filter: none is marked. */
	value: T | null;
	onChange: (value: T) => void;
}

/** One choice among a few, each with its count: the filter of the trays and lists. */
export default function SegmentedFilter<T extends string>({ options, value, onChange }: SegmentedFilterProps<T>) {
	return (
		<Box
			sx={{
				display: 'inline-flex',
				scrollbarWidth: 'none',
				// What does not fit slides; a button never shrinks over the next one.
				'& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
				alignItems: 'center',
				gap: 0.25,
				p: 0.25,
				borderRadius: '8px',
				border: '1px solid',
				borderColor: 'divider',
				bgcolor: 'background.default',
				overflowX: 'auto',
				maxWidth: '100%'
			}}
		>
			{options.map((option) => {
				const isSelected = value === option.id;

				return (
					<Button
						key={option.id}
						size="small"
						onClick={() => onChange(option.id)}
						aria-label={option.ariaLabel}
						aria-pressed={isSelected}
						sx={{
							minWidth: 0,
							px: 1.25,
							height: 28,
							borderRadius: '6px',
							fontSize: 'support',
							fontWeight: isSelected ? 600 : 500,
							textTransform: 'none',
							color: isSelected ? 'primary.main' : 'text.secondary',
							bgcolor: isSelected ? 'primary.soft' : 'transparent',
							'&:hover': { bgcolor: isSelected ? 'primary.soft' : 'action.hover' }
						}}
					>
						{option.label} ({option.count})
					</Button>
				);
			})}
		</Box>
	);
}
