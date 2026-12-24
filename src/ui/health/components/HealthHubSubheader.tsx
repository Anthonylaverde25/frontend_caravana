import SectionTabs, { type SectionTab } from '@/components/section-tabs/SectionTabs';

export type HealthHubTabKey = 'pre-service' | 'protocols' | 'portal';

interface HealthHubSubheaderProps {
	activeTab: HealthHubTabKey;
	/** The tabs the member's permissions open, in order. */
	tabs: HealthHubTabKey[];
	onTabChange: (tab: HealthHubTabKey) => void;
}

const TABS: SectionTab<HealthHubTabKey>[] = [
	{ value: 'pre-service', label: 'Pre-Servicio & Toros', icon: 'heroicons-outline:shield-check' },
	{ value: 'protocols', label: 'Protocolos Diagnósticos', icon: 'heroicons-outline:document-check' },
	{ value: 'portal', label: 'Portales Veterinarios', icon: 'heroicons-outline:users' }
];

/** Tabs of health: the pre-service bull evaluation, the lab protocols and the veterinarians' portals. */
export default function HealthHubSubheader({ activeTab, tabs, onTabChange }: HealthHubSubheaderProps) {
	return (
		<SectionTabs
			ariaLabel="Sanidad y veterinaria"
			value={activeTab}
			tabs={TABS.filter((tab) => tabs.includes(tab.value))}
			onChange={onTabChange}
		/>
	);
}
