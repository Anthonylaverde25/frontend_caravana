import { useState } from 'react';
import { Menu, MenuItem, ListItemText } from '@mui/material';
import SectionTabs, { type SectionTab } from '@/components/section-tabs/SectionTabs';
import { ItemCategory } from '@/core/items/domain/entities/ItemCategory';
import { ResolvedTab } from './itemTabs';

interface ItemsCategorySubheaderProps {
	resolved: { featured: ResolvedTab[]; others: ItemCategory[] };
	/** 'all', a featured key, or 'other'. */
	activeTabKey: string;
	activeOtherId: number | null;
	onSelectTab: (key: string) => void;
	onSelectOther: (id: number) => void;
}

/** The catalog's tabs; the active one comes from the URL (semen S-A, DA1). */
export default function ItemsCategorySubheader({ resolved, activeTabKey, activeOtherId, onSelectTab, onSelectOther }: ItemsCategorySubheaderProps) {
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const otherRootCategories = resolved.others;
	const activeRootCat = otherRootCategories.find((c) => c.id === activeOtherId) ?? null;
	const isOtherActive = activeTabKey === 'other';
	const selectedOtherLabel = isOtherActive && activeRootCat ? activeRootCat.name : null;

	const tabs: SectionTab<string>[] = [
		{ value: 'all', label: 'Todos' },
		...resolved.featured.map((tab) => ({ value: tab.key, label: tab.label }))
	];
	if (otherRootCategories.length > 0) {
		tabs.push({
			value: 'other',
			label: selectedOtherLabel ? `Otras: ${selectedOtherLabel}` : 'Otras categorías',
			endIcon: 'heroicons-mini:chevron-down',
			onClick: (event) => setAnchorEl(event.currentTarget)
		});
	}

	return (
		<SectionTabs
			ariaLabel="Categorías de ítems"
			value={activeTabKey}
			tabs={tabs}
			// "Otras" only opens its menu; the category chosen there is what changes the tab.
			onChange={(value) => value !== 'other' && onSelectTab(value)}
		>
			{/* Dropdown Menu for Other Categories */}
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={() => setAnchorEl(null)}
				PaperProps={{
					sx: {
						mt: 0.5,
						minWidth: 220,
						boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
						borderRadius: '8px'
					}
				}}
			>
				{otherRootCategories.map((cat) => (
					<MenuItem
						key={cat.id}
						selected={activeRootCat?.id === cat.id}
						onClick={() => {
							onSelectOther(cat.id);
							setAnchorEl(null);
						}}
						sx={{ py: 1 }}
					>
						<ListItemText
							primary={cat.name}
							primaryTypographyProps={{
								fontSize: '0.875rem',
								fontWeight: activeRootCat?.id === cat.id ? 700 : 500
							}}
						/>
					</MenuItem>
				))}
			</Menu>
		</SectionTabs>
	);
}
