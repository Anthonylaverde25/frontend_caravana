import SectionTabs, { type SectionTab } from '@/components/section-tabs/SectionTabs';

export type AdministrativeBatchesTabKey = 'consumption' | 'death' | 'exit' | 'quarantine' | 'reserve' | 'assignment';

interface AdministrativeBatchesSubheaderProps {
	activeTab: AdministrativeBatchesTabKey;
	onTabChange: (tab: AdministrativeBatchesTabKey) => void;
}

const TABS: SectionTab<AdministrativeBatchesTabKey>[] = [
	{ value: 'consumption', label: 'Consumo Interno', icon: 'heroicons-outline:fire' },
	{ value: 'death', label: 'Muertes / Bajas', icon: 'heroicons-outline:x-circle' },
	{ value: 'exit', label: 'Lote Egresos', icon: 'heroicons-outline:arrow-up-on-square' },
	{ value: 'quarantine', label: 'Cuarentena', icon: 'heroicons-outline:shield-exclamation' },
	{ value: 'reserve', label: 'Lote Reserva', icon: 'heroicons-outline:archive-box' },
	{ value: 'assignment', label: 'Asignar a Lote Propio', icon: 'heroicons-outline:arrow-right-start-on-rectangle' }
];

/** Tabs of the administrative batches: consumption, losses, exits, quarantine, reserve and assignment. */
export default function AdministrativeBatchesSubheader({ activeTab, onTabChange }: AdministrativeBatchesSubheaderProps) {
	return <SectionTabs ariaLabel="Lotes administrativos" value={activeTab} tabs={TABS} onChange={onTabChange} />;
}
