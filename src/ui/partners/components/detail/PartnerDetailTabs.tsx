import { Box, ButtonBase } from '@mui/material';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

export type PartnerDetailTab = 'summary' | 'contacts' | 'farms' | 'documents' | 'orders';

interface PartnerDetailTabsProps {
	value: PartnerDetailTab;
	contactsCount: number;
	farmsCount: number;
	documentsCount: number | null;
	ordersCount: number | null;
	showDocuments: boolean;
	showOrders: boolean;
	onChange: (tab: PartnerDetailTab) => void;
}

const TABS: { value: PartnerDetailTab; label: string }[] = [
	{ value: 'summary', label: 'Resumen' },
	{ value: 'contacts', label: 'Contactos' },
	{ value: 'farms', label: 'Establecimientos' },
	{ value: 'documents', label: 'Comprobantes' },
	{ value: 'orders', label: 'Órdenes de hacienda' }
];

/**
 * The sections of the partner page, underlined on the rule of the header (mirrors HerdBatchTabs).
 */
export default function PartnerDetailTabs({
	value,
	contactsCount,
	farmsCount,
	documentsCount,
	ordersCount,
	showDocuments,
	showOrders,
	onChange
}: PartnerDetailTabsProps) {
	const strip = useActiveTabInView<HTMLElement>(value);
	const countOf = (tab: PartnerDetailTab): number | null => {
		if (tab === 'contacts') return contactsCount;
		if (tab === 'farms') return farmsCount;
		if (tab === 'documents') return documentsCount;
		if (tab === 'orders') return ordersCount;
		return null;
	};

	const visibleTabs = TABS.filter((tab) => {
		if (tab.value === 'documents') return showDocuments;
		if (tab.value === 'orders') return showOrders;
		return true;
	});

	return (
		<Box ref={strip} component="nav" aria-label="Secciones del cliente o proveedor" sx={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', '& > *': { flexShrink: 0, whiteSpace: 'nowrap' }, columnGap: 3 }}>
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

