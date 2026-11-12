import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const FiscalDocumentsView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentsView'));
const FiscalDocumentEntryView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentEntryView'));
const FiscalDocumentDetailView = lazy(() => import('src/ui/fiscal-documents/views/FiscalDocumentDetailView'));
const PendingDeliveryNotesView = lazy(() => import('src/ui/fiscal-documents/views/PendingDeliveryNotesView'));

/**
 * The register of provider documents (invoices, credit notes, tickets, delivery notes), its full-screen
 * entry, the delivery notes waiting for their invoice and each document's file.
 */
const route: FuseRouteItemType = {
	path: 'fiscal-documents',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={Permission.PURCHASES_VIEW}>
					<FiscalDocumentsView />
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
					<PendingDeliveryNotesView />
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
