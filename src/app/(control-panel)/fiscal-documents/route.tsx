import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const FiscalDocumentsHubView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentsHubView'));
const FiscalDocumentEntryView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentEntryView'));
const FiscalDocumentDetailView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentDetailView'));

/**
 * The register of provider documents (invoices, credit notes, tickets, delivery notes), the delivery
 * notes waiting for their invoice (consolidated in one tabbed hub), full-screen entry, and each document's file.
 */
const route: FuseRouteItemType = {
	path: 'fiscal-documents',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={Permission.PURCHASES_VIEW}>
					<FiscalDocumentsHubView tab="documents" />
				</RequirePermission>
			)
		},
		{
			path: 'new',
			element: (
				<RequirePermission permission={Permission.PURCHASES_WRITE}>
					<FiscalDocumentEntryView />
				</RequirePermission>
			)
		},
		{
			path: 'delivery-notes',
			element: (
				<RequirePermission permission={Permission.PURCHASES_VIEW}>
					<FiscalDocumentsHubView tab="delivery-notes" />
				</RequirePermission>
			)
		},
		{
			path: ':documentId',
			element: (
				<RequirePermission permission={Permission.PURCHASES_VIEW}>
					<FiscalDocumentDetailView />
				</RequirePermission>
			)
		}
	]
};

export default route;
