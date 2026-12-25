import { Box, ButtonBase } from '@mui/material';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

export type HerdBatchTab = 'summary' | 'novelties' | 'caravans' | 'paddocks' | 'consumption';

interface HerdBatchTabsProps {
	value: HerdBatchTab;
	caravanCount: number | null;
	alertsCount?: number;
	onChange: (tab: HerdBatchTab) => void;
}

const TABS: { value: HerdBatchTab; label: string }[] = [
	{ value: 'summary', label: 'Resumen' },
	{ value: 'novelties', label: 'Novedades' },
	{ value: 'caravans', label: 'Caravanas' },
	{ value: 'paddocks', label: 'Potreros' },
	{ value: 'consumption', label: 'Consumos y costos' }
];

/**
 * The sections of the batch page, underlined on the rule of the header. Blue is left to the actions.
 * ButtonBase, not Button: the theme paints every text button with the palette colour.
 */
export function HerdBatchTabs({ value, caravanCount, alertsCount, onChange }: HerdBatchTabsProps) {
	const strip = useActiveTabInView<HTMLElement>(value);
	const countOf = (tab: HerdBatchTab) => {
		if (tab === 'novelties' && typeof alertsCount === 'number' && alertsCount > 0) return alertsCount;

		if (tab === 'caravans' && caravanCount != null) return caravanCount;

		return null;
	};

	return (
		<Box
			ref={strip}
			component="nav"
			aria-label="Secciones del lote"
			sx={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', '& > *': { flexShrink: 0, whiteSpace: 'nowrap' }, columnGap: 3 }}
		>
			{TABS.map((tab) => {
				const active = tab.value === value;
				const count = countOf(tab.value);

				return (
					<ButtonBase
						key={tab.value}
						onClick={() => onChange(tab.value)}
						aria-current={active ? 'page' : undefined}
						sx={{
							py: 1.25,
							fontSize: 'support',
							fontWeight: active ? 600 : 400,
							color: active ? 'text.primary' : 'text.secondary',
							borderBottom: 2,
							borderColor: active ? 'primary.main' : 'transparent',
							'&:hover': { color: 'text.primary' }
						}}
					>
						{tab.label}
						{count !== null && (
							<Box
								component="span"
								sx={{ ml: 0.75, fontWeight: 600, color: 'text.primary' }}
							>
								{count}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);
}

export default HerdBatchTabs;
