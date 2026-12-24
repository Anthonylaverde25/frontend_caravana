import SectionTabs from '@/components/section-tabs/SectionTabs';

export type HerdHubTabKey = 'batches' | 'empty-batches' | 'paddocks' | 'production' | 'movements';

interface HerdHubSubheaderProps {
	activeTab: HerdHubTabKey;
	onTabChange: (tab: HerdHubTabKey) => void;
	stockedCount?: number;
	emptyCount?: number;
}

/** Tabs of the herd: batches with cattle, empty ones, paddocks, the production sheet and the movements. */
export default function HerdHubSubheader({ activeTab, onTabChange, stockedCount, emptyCount }: HerdHubSubheaderProps) {
	return (
		<SectionTabs
			ariaLabel="Hacienda"
			value={activeTab}
			onChange={onTabChange}
			tabs={[
				{ value: 'batches', label: 'Lotes & Caravanas', icon: 'heroicons-outline:rectangle-stack', count: stockedCount },
				{ value: 'empty-batches', label: 'Lotes Vacíos', icon: 'heroicons-outline:inbox', count: emptyCount },
				{ value: 'paddocks', label: 'Potreros', icon: 'heroicons-outline:map' },
				{ value: 'production', label: 'Planilla de Producción', icon: 'heroicons-outline:clipboard-document-list' },
				{ value: 'movements', label: 'Historial de Movimientos', icon: 'heroicons-outline:arrow-path' }
			]}
		/>
	);
}
