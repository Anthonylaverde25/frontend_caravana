import { Box, ButtonBase } from '@mui/material';

export type CaravanDrawerTab = 'summary' | 'weights' | 'history';

interface CaravanDrawerTabsProps {
	value: CaravanDrawerTab;
	/** Weights and history need the loaded caravan; the summary is always reachable. */
	disabled: boolean;
	onChange: (tab: CaravanDrawerTab) => void;
}

const TABS: { value: CaravanDrawerTab; label: string }[] = [
	{ value: 'summary', label: 'Resumen' },
	{ value: 'weights', label: 'Pesos' },
	{ value: 'history', label: 'Historial' }
];

/**
 * The sections of the caravan drawer, underlined on the rule of the header (same pattern as
 * HerdBatchTabs). Blue is left to the actions. ButtonBase, not Tabs/Button: the theme paints them.
 */
export function CaravanDrawerTabs({ value, disabled, onChange }: CaravanDrawerTabsProps) {
	return (
		<Box
			component="nav"
			aria-label="Secciones de la ficha"
			sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3, mt: 1.5, mb: '-1px' }}
		>
			{TABS.map((tab) => {
				const active = tab.value === value;
				const off = disabled && tab.value !== 'summary';

				return (
					<ButtonBase
						key={tab.value}
						onClick={() => onChange(tab.value)}
						disabled={off}
						aria-current={active ? 'page' : undefined}
						sx={{
							py: 1.25,
							fontSize: '0.82rem',
							fontWeight: active ? 600 : 400,
							color: active ? 'text.primary' : 'text.secondary',
							borderBottom: 2,
							borderColor: active ? 'text.primary' : 'transparent',
							'&:hover': { color: 'text.primary' },
							'&.Mui-disabled': { color: 'text.disabled' }
						}}
					>
						{tab.label}
					</ButtonBase>
				);
			})}
		</Box>
	);
}

export default CaravanDrawerTabs;
