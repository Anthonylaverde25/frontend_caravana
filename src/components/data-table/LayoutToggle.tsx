import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export interface LayoutOption<L extends string> {
	value: L;
	label: string;
	icon: string;
}

interface LayoutToggleProps<L extends string> {
	value: L;
	options: LayoutOption<L>[];
	onChange: (layout: L) => void;
	ariaLabel: string;
}

/** Switches a screen between the ways it can draw the same records. */
export default function LayoutToggle<L extends string>({ value, options, onChange, ariaLabel }: LayoutToggleProps<L>) {
	return (
		<ToggleButtonGroup
			exclusive
			size="small"
			value={value}
			onChange={(_, next: L | null) => next && onChange(next)}
			aria-label={ariaLabel}
			sx={{
				'& .MuiToggleButton-root': {
					px: 1.5,
					py: 0.4,
					gap: 0.75,
					fontSize: 'support',
					fontWeight: 600,
					textTransform: 'none',
					borderColor: 'divider',
					'&.Mui-selected, &.Mui-selected:hover': { color: 'primary.main', bgcolor: 'primary.soft' }
				}
			}}
		>
			{options.map((option) => (
				<ToggleButton
					key={option.value}
					value={option.value}
				>
					<FuseSvgIcon size={16}>{option.icon}</FuseSvgIcon>
					{option.label}
				</ToggleButton>
			))}
		</ToggleButtonGroup>
	);
}
