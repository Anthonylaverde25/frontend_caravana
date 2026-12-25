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
	'src/ui/herd/components/castration/CastrationDialog.tsx',
	'src/ui/herd/components/castration/VoidCastrationDialog.tsx',
	'src/ui/herd/components/category-change/ChangeCategoryDialog.tsx',
	'src/ui/herd/components/death/RegisterDeathDialog.tsx',
	'src/ui/herd/components/dehorning/VoidDehorningDialog.tsx',
	'src/ui/herd/components/dehorning/dehorning.ts',
	'src/ui/herd/components/shared/abortion/RegisterAbortionDialog.tsx',
	'src/ui/herd/components/tag-calves/TagCalvesDialog.tsx',
	'src/ui/livestock/template/TemplateGenerator.tsx',
	'src/ui/upload-document-ocr/components/UploadSectionOcr.tsx',
	'src/ui/work-templates/components/scan/ing02/ScanIng02Workspace.tsx',
	'src/ui/work-templates/components/scan/ing03/ScanIng03Workspace.tsx',
	'src/ui/work-templates/hooks/useCact01Pages.ts',
	'src/ui/work-templates/hooks/useCact01SourceBatch.ts',
	'src/ui/work-templates/hooks/useCact01Submission.ts',
	'src/ui/work-templates/hooks/useDest01Pages.ts',
	'src/ui/work-templates/hooks/useDest01Submission.ts',
	'src/ui/work-templates/hooks/useIng03Pages.ts',
	'src/ui/work-templates/hooks/useLser01Submission.ts',
	'src/ui/work-templates/hooks/usePar01Pages.ts',
	'src/ui/work-templates/hooks/usePar01Submission.ts',
	'src/ui/work-templates/hooks/useScanSession.ts',
	'src/ui/work-templates/scan-adapters/ing01/Ing01ScanAdapter.tsx',
	'src/ui/work-templates/scan-adapters/tor01/Tor01ScanAdapter.tsx',
	'src/ui/work-templates/views/WorkTemplatePrintView.tsx'
];
