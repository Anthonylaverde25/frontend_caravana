import { Box, ButtonBase } from '@mui/material';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

export type PartnerDrawerTab = 'summary' | 'contacts' | 'farms' | 'activity';

interface PartnerDrawerTabsProps {
	value: PartnerDrawerTab;
	disabled: boolean;
	contactsCount: number;
	farmsCount: number;
	onChange: (tab: PartnerDrawerTab) => void;
}

/** Underlined navigation tabs of the partner drawer (mirrors CaravanDrawerTabs). */
export default function PartnerDrawerTabs({
	value,
	disabled,
	contactsCount,
	farmsCount,
	onChange
}: PartnerDrawerTabsProps) {
	const strip = useActiveTabInView<HTMLElement>(value);
	const tabs: { value: PartnerDrawerTab; label: string; count?: number }[] = [
		{ value: 'summary', label: 'Resumen' },
		{ value: 'contacts', label: 'Contactos', count: contactsCount },
		{ value: 'farms', label: 'Granjas', count: farmsCount },
		{ value: 'activity', label: 'Actividad' }
	];

	return (
		<Box ref={strip} component="nav" aria-label="Secciones de la ficha" sx={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', '& > *': { flexShrink: 0, whiteSpace: 'nowrap' }, columnGap: 2.5, mt: 1.5, mb: '-1px' }}>
			{tabs.map((item) => {
				const active = item.value === value;
				const off = disabled && item.value !== 'summary';
				return (
					<ButtonBase
						key={item.value}
						onClick={() => onChange(item.value)}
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
						{item.label}
						{item.count != null && !disabled && (
							<Box component="span" sx={{ ml: 0.65, fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
								{item.count}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);
}

