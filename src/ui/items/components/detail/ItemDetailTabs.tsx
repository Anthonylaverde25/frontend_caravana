import { Box, ButtonBase } from '@mui/material';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

export type ItemDetailTab = 'general' | 'presentations' | 'providers' | 'stock' | 'kardex';

interface ItemDetailTabsProps {
	value: ItemDetailTab;
	presentationsCount: number;
	providersCount: number;
	trackStock: boolean;
	onChange: (tab: ItemDetailTab) => void;
}

const TABS: { value: ItemDetailTab; label: string }[] = [
	{ value: 'general', label: 'General' },
	{ value: 'presentations', label: 'Presentaciones' },
	{ value: 'providers', label: 'Proveedores' },
	{ value: 'stock', label: 'Stock' },
	{ value: 'kardex', label: 'Kardex' }
];

/**
 * Sections of the item sheet, underlined on the rule of the header (mirrors PartnerDetailTabs).
 */
export default function ItemDetailTabs({
	value,
	presentationsCount,
	providersCount,
	trackStock,
	onChange
}: ItemDetailTabsProps) {
	const strip = useActiveTabInView<HTMLElement>(value);
	const countOf = (tab: ItemDetailTab): number | null => {
		if (tab === 'presentations') return presentationsCount;
		if (tab === 'providers') return providersCount;
		return null;
	};

	const visibleTabs = TABS.filter((tab) => {
		if (tab.value === 'stock' || tab.value === 'kardex') return trackStock;
		return true;
	});

	return (
		<Box
			ref={strip}
			component="nav"
			aria-label="Secciones del artículo o servicio"
			sx={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', '& > *': { flexShrink: 0, whiteSpace: 'nowrap' }, columnGap: 3 }}
		>
			{visibleTabs.map((tab) => {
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
							borderColor: active ? 'text.primary' : 'transparent',
							'&:hover': { color: 'text.primary' }
						}}
					>
						{tab.label}
						{count !== null && (
							<Box component="span" sx={{ ml: 0.75, fontWeight: 600, color: 'text.primary' }}>
								{count}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);
}

