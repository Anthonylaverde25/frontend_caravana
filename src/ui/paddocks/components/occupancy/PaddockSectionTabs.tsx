import { ButtonBase, Stack } from '@mui/material';

export type PaddockSection = 'batches' | 'movements';

interface PaddockSectionTabsProps {
	value: PaddockSection;
	batchCount: number;
	onChange: (section: PaddockSection) => void;
}

/** What the detail shows below the figures: the batches inside, or the recent entries and exits. */
export default function PaddockSectionTabs({ value, batchCount, onChange }: PaddockSectionTabsProps) {
	const tabs: { key: PaddockSection; label: string }[] = [
		{ key: 'batches', label: `Lotes (${batchCount})` },
		{ key: 'movements', label: 'Movimientos recientes' }
	];

	return (
		<Stack
			direction="row"
			spacing={2.5}
			role="tablist"
			aria-label="Detalle del potrero"
			sx={{ mx: 3, mt: 1.5, mb: 1.5, borderBottom: 1, borderColor: 'divider' }}
		>
			{tabs.map(({ key, label }) => (
				<ButtonBase
					key={key}
					role="tab"
					aria-selected={value === key}
					onClick={() => onChange(key)}
					sx={{
						py: 1,
						mb: '-1px',
						fontSize: '0.85rem',
						fontWeight: value === key ? 700 : 600,
						color: value === key ? 'text.primary' : 'text.secondary',
						borderBottom: '2px solid',
						borderColor: value === key ? 'success.main' : 'transparent',
						'&:hover': { color: 'text.primary' }
					}}
				>
					{label}
				</ButtonBase>
			))}
		</Stack>
	);
}
