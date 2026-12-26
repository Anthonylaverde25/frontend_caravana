/**
 * Screens that still call the API themselves. The list only shrinks: a file leaves it when its
 * calls move to a repository in src/core, and no new file enters.
 */
export default [
	'src/app/\\(public\\)/invitacion/InvitationAcceptView.tsx',
	'src/components/caravan/UploadSection.tsx',
	'src/components/caravan/upload-section/ResultsPanel.tsx',
	'src/ui/dashboard/hooks/useOperationalKpis.ts',
	'src/ui/fiscal-documents/components/entry/image/useImageRecognition.ts',
	'src/ui/gestation/components/dialogs/ServiceOrderPrintSheetDialog.tsx',
	'src/ui/gestation/components/pre-service/dialogs/LabResultsEntryDialog.tsx',
	'src/ui/livestock/template/TemplateGenerator.tsx',
	'src/ui/upload-document-ocr/components/UploadSectionOcr.tsx',
	'src/ui/work-templates/components/scan/ing02/ScanIng02Workspace.tsx',
	'src/ui/work-templates/components/scan/ing03/ScanIng03Workspace.tsx',
	'src/ui/work-templates/views/WorkTemplatePrintView.tsx'
];
