import { Tabs, Tab, Box } from '@mui/material';
import { OperationalCategoryKey } from '@/features/dashboard/operationalKpis.types';

interface OperationalOrdersTabsProps {
	activeTab: OperationalCategoryKey | 'ALL';
	onSelectTab: (tab: OperationalCategoryKey | 'ALL') => void;
	counts: {
		all: number;
		entry_orders: number;
		transfer_orders: number;
		weaning_orders: number;
		birth_orders: number;
	};
}

export function OperationalOrdersTabs({ activeTab, onSelectTab, counts }: OperationalOrdersTabsProps) {
	const items: { value: OperationalCategoryKey | 'ALL'; label: string; count: number }[] = [
		{ value: 'ALL', label: 'Todas', count: counts.all },
		{ value: 'entry_orders', label: 'Entradas', count: counts.entry_orders },
		{ value: 'transfer_orders', label: 'Traslados', count: counts.transfer_orders },
		{ value: 'weaning_orders', label: 'Destetes', count: counts.weaning_orders },
		{ value: 'birth_orders', label: 'Parición', count: counts.birth_orders }
	];

	return (
		<Box
			sx={{
				borderBottom: 1,
				borderColor: 'divider',
				px: 1.5,
				bgcolor: 'primary.soft'
			}}
		>
			<Tabs
				value={activeTab}
				onChange={(_, value) => onSelectTab(value)}
				variant="scrollable"
				scrollButtons="auto"
				sx={{
					minHeight: 38,
					backgroundColor: 'transparent !important',
					padding: '0 !important',
					borderRadius: '0 !important',
					boxShadow: 'none !important',
					'& .MuiTabs-indicator': {
						top: 'auto !important',
						bottom: '0 !important',
						height: '2px !important',
						minHeight: '2px !important',
						maxHeight: '2px !important',
						backgroundColor: 'primary.main',
						borderRadius: '2px 2px 0 0 !important',
						boxShadow: 'none !important',
						border: 'none !important'
					},
					'& .MuiTab-root': {
						minHeight: '38px !important',
						minWidth: 'auto !important',
						py: '8px !important',
						px: '12px !important',
						borderRadius: '0 !important',
						backgroundColor: 'transparent !important',
						border: 'none !important',
						boxShadow: 'none !important',
						fontSize: 'support',
						fontWeight: '500 !important',
						textTransform: 'none',
						color: 'text.secondary',
						'&:hover': {
							color: 'text.primary',
							backgroundColor: 'transparent !important'
						},
						'&.Mui-selected': {
							color: 'primary.main',
							fontWeight: '700 !important',
							backgroundColor: 'transparent !important'
						}
					}
				}}
			>
				{items.map((tab) => (
					<Tab
						key={tab.value}
						value={tab.value}
						sx={{ opacity: tab.count === 0 && tab.value !== 'ALL' ? 0.55 : 1 }}
						label={
							<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.625 }}>
								<span>{tab.label}</span>
								<Box
									component="span"
									sx={{
										fontSize: 'min',
										fontWeight: 600,
										color: 'text.secondary',
										fontVariantNumeric: 'tabular-nums'
									}}
								>
									{tab.count}
								</Box>
							</Box>
						}
					/>
				))}
			</Tabs>
		</Box>
	);
}
