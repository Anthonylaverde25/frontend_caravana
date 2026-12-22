import { ButtonBase, Stack } from '@mui/material';

interface SectionTabsProps<K extends string> {
	value: K;
	tabs: { key: K; label: string }[];
	label: string;
	onChange: (key: K) => void;
	/** Side margin, in theme units: the padding of the sheet that holds them. */
	inset?: number;
}

/** Underlined tabs of a paddock's sheet, the same in the list and over the map. */
export default function SectionTabs<K extends string>({
	value,
	tabs,
	label,
	onChange,
	inset = 3
}: SectionTabsProps<K>) {
	return (
		<Stack
			direction="row"
			spacing={2.5}
			role="tablist"
			aria-label={label}
			sx={{ mx: inset, borderBottom: 1, borderColor: 'divider' }}
		>
			{tabs.map((tab) => (
				<ButtonBase
					key={tab.key}
					role="tab"
					aria-selected={value === tab.key}
					onClick={() => onChange(tab.key)}
					sx={{
						py: 1,
						mb: '-1px',
						fontSize: '0.85rem',
						fontWeight: value === tab.key ? 700 : 600,
						color: value === tab.key ? 'text.primary' : 'text.secondary',
						borderBottom: '2px solid',
						borderColor: value === tab.key ? 'success.main' : 'transparent',
						'&:hover': { color: 'text.primary' }
					}}
				>
					{tab.label}
				</ButtonBase>
			))}
		</Stack>
	);
}
