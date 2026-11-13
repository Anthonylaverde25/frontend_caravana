import { useNavigate } from 'react-router';
import { usePendingDeliveryNotes } from '@/features/fiscal/hooks/useDeliveryNotes';
import FiscalDocumentsSubheader, { FiscalDocumentsTabKey } from '../components/list/FiscalDocumentsSubheader';
import FiscalDocumentsView from './FiscalDocumentsView';
import PendingDeliveryNotesView from './PendingDeliveryNotesView';

interface FiscalDocumentsHubViewProps {
	tab?: FiscalDocumentsTabKey;
}

/**
 * Unified hub for provider documents (/fiscal-documents) and pending delivery notes
 * (/fiscal-documents/delivery-notes), switching via subheader tabs while preserving direct URLs.
 */
export default function FiscalDocumentsHubView({ tab = 'documents' }: FiscalDocumentsHubViewProps) {
	const navigate = useNavigate();
	const { data: pending = [], isSuccess } = usePendingDeliveryNotes();

	const handleTabChange = (nextTab: FiscalDocumentsTabKey) => {
		navigate(nextTab === 'delivery-notes' ? '/fiscal-documents/delivery-notes' : '/fiscal-documents');
	};

	const subHeader = (
		<FiscalDocumentsSubheader
			activeTab={tab}
			onTabChange={handleTabChange}
			pendingCount={isSuccess ? pending.length : undefined}
		/>
	);

	if (tab === 'delivery-notes') {
		return <PendingDeliveryNotesView subHeader={subHeader} />;
	}

	return <FiscalDocumentsView subHeader={subHeader} />;
}

