import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import HealthHubSubheader, { HealthHubTabKey } from '../components/HealthHubSubheader';
import { PreServiceView } from '@/ui/gestation/views/PreServiceView';
import { DiagnosticProtocolsView } from '@/ui/gestation/views/DiagnosticProtocolsView';
import { PortalDirectoryView } from '@/ui/gestation/views/veterinary-portal/PortalDirectoryView';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';

/**
 * HealthHubView Component
 * Consolidated Hub for Sanidad & Control Veterinario.
 * Hosts "Pre-Servicio & Toros", "Protocolos Diagnósticos", and "Portales Veterinarios"
 * under canonical subHeader tabs, synchronizing state with the URL (?tab=...).
 */
/** What opens each tab: the portal tab lists professionals and their keys. */
const TAB_PERMISSIONS: Record<HealthHubTabKey, readonly string[]> = {
	'pre-service': [Permission.HEALTH_EVALUATIONS_VIEW],
	protocols: [Permission.HEALTH_PROTOCOLS_VIEW],
	portal: [Permission.HEALTH_PORTAL_VIEW, Permission.HEALTH_VETERINARIANS_VIEW]
};
const TAB_ORDER: HealthHubTabKey[] = ['pre-service', 'protocols', 'portal'];

export default function HealthHubView() {
	const [searchParams, setSearchParams] = useSearchParams();
	const can = useCan();
	// The route already demands one of them, so at least one tab is always allowed.
	const allowedTabs = useMemo(() => TAB_ORDER.filter((tab) => can(TAB_PERMISSIONS[tab])), [can]);

	const activeTab: HealthHubTabKey = useMemo(() => {
		const rawTab = searchParams.get('tab') as HealthHubTabKey | null;
		if (rawTab && allowedTabs.includes(rawTab)) {
			return rawTab;
		}
		return allowedTabs[0] ?? 'pre-service';
	}, [searchParams, allowedTabs]);

	const handleTabChange = (nextTab: HealthHubTabKey) => {
		const next = new URLSearchParams(searchParams);
		if (nextTab === 'pre-service') {
			next.delete('tab');
		} else {
			next.set('tab', nextTab);
		}
		setSearchParams(next, { replace: true });
	};

	const subHeader = <HealthHubSubheader activeTab={activeTab} tabs={allowedTabs} onTabChange={handleTabChange} />;

	if (activeTab === 'protocols') {
		return <DiagnosticProtocolsView subHeader={subHeader} />;
	}

	if (activeTab === 'portal') {
		return <PortalDirectoryView subHeader={subHeader} />;
	}

	return <PreServiceView subHeader={subHeader} />;
}
