import SectionTabs from '@/components/section-tabs/SectionTabs';

export type CalvesHubTabKey = 'at-foot' | 'paternity' | 'orders' | 'batches' | 'deviations' | 'weighings';

interface CalvesHubSubheaderProps {
	activeTab: CalvesHubTabKey;
	onTabChange: (tab: CalvesHubTabKey) => void;
	atFootCount: number;
	paternityCount: number;
	openOrdersCount: number;
	weaningBatchesCount: number;
	pendingDeviationsCount: number;
	/** Calves born or weaned without weight, still to weigh. */
	pendingWeighingsCount: number;
}

/** Work left in a tab: how much, or "al día" when there is none. */
const workLeft = (count: number, unit: string) => ({ count: count > 0 ? `${count} ${unit}` : 'al día', pending: count > 0 });

/** Tabs of /gestation/births: from the calves at foot to the ones still to weigh. */
export default function CalvesHubSubheader({
	activeTab,
	onTabChange,
	atFootCount,
	paternityCount,
	openOrdersCount,
	weaningBatchesCount,
	pendingDeviationsCount,
	pendingWeighingsCount
}: CalvesHubSubheaderProps) {
	return (
		<SectionTabs
			ariaLabel="Crías y destete"
			value={activeTab}
			onChange={onTabChange}
			tabs={[
				{ value: 'at-foot', label: 'Crías al pie', icon: 'heroicons-outline:sparkles', count: atFootCount },
				{
					value: 'paternity',
					label: 'Paternidad pendiente',
					icon: 'heroicons-outline:finger-print',
					...workLeft(paternityCount, 'pendientes')
				},
				{
					value: 'orders',
					label: 'Órdenes de destete',
					icon: 'heroicons-outline:clipboard-document-list',
					count: openOrdersCount > 0 ? `${openOrdersCount} abiertas` : 0
				},
				{
					value: 'batches',
					label: 'Lotes de destete',
					icon: 'heroicons-outline:clock',
					count: weaningBatchesCount > 0 ? `${weaningBatchesCount} lotes` : 0
				},
				{
					value: 'deviations',
					label: 'Desvíos',
					icon: 'heroicons-outline:exclamation-triangle',
					...workLeft(pendingDeviationsCount, 'sin revisar')
				},
				{
					value: 'weighings',
					label: 'Por pesar',
					icon: 'heroicons-outline:scale',
					...workLeft(pendingWeighingsCount, pendingWeighingsCount === 1 ? 'cría' : 'crías')
				}
			]}
		/>
	);
}
