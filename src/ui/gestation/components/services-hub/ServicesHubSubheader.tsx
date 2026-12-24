import SectionTabs from '@/components/section-tabs/SectionTabs';

export type ServicesHubTabKey = 'conventional' | 'insemination' | 'history';

interface ServicesHubSubheaderProps {
	activeTab: ServicesHubTabKey;
	onTabChange: (tab: ServicesHubTabKey) => void;
	conventionalCount: number;
	inseminationCount: number;
	historyCount: number;
}

/** Tabs of /gestation/services: the two kinds of order with work left and the closed ones. */
export default function ServicesHubSubheader({
	activeTab,
	onTabChange,
	conventionalCount,
	inseminationCount,
	historyCount
}: ServicesHubSubheaderProps) {
	return (
		<SectionTabs
			ariaLabel="Servicios"
			value={activeTab}
			onChange={onTabChange}
			tabs={[
				{
					value: 'conventional',
					label: 'Convencionales',
					icon: 'heroicons-outline:user-group',
					count: conventionalCount || undefined
				},
				{
					value: 'insemination',
					label: 'Inseminación',
					icon: 'heroicons-outline:beaker',
					count: inseminationCount || undefined
				},
				{ value: 'history', label: 'Historial', icon: 'heroicons-outline:archive-box', count: historyCount || undefined }
			]}
		/>
	);
}
