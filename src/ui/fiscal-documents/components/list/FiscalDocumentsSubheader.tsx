import SectionTabs from '@/components/section-tabs/SectionTabs';

export type FiscalDocumentsTabKey = 'documents' | 'delivery-notes';

interface FiscalDocumentsSubheaderProps {
	activeTab: FiscalDocumentsTabKey;
	onTabChange: (tab: FiscalDocumentsTabKey) => void;
	pendingCount?: number;
}

/** Tabs of /fiscal-documents: the documents and the delivery notes still without an invoice. */
export default function FiscalDocumentsSubheader({ activeTab, onTabChange, pendingCount }: FiscalDocumentsSubheaderProps) {
	return (
		<SectionTabs
			ariaLabel="Comprobantes"
			value={activeTab}
			onChange={onTabChange}
			tabs={[
				{ value: 'documents', label: 'Comprobantes', icon: 'heroicons-outline:receipt-percent' },
				{
					value: 'delivery-notes',
					label: 'Remitos a facturar',
					icon: 'heroicons-outline:truck',
					count: pendingCount || undefined,
					pending: true
				}
			]}
		/>
	);
}
