/**
 * Screens that still call the API themselves. The list only shrinks: a file leaves it when its
 * calls move to a repository in src/core, and no new file enters.
 */
export default [
	'src/components/caravan/UploadSection.tsx',
	'src/components/caravan/upload-section/ResultsPanel.tsx',
	'src/ui/gestation/components/pre-service/dialogs/LabResultsEntryDialog.tsx',
	'src/ui/livestock/template/TemplateGenerator.tsx',
	'src/ui/upload-document-ocr/components/UploadSectionOcr.tsx',
	'src/ui/work-templates/views/WorkTemplatePrintView.tsx'
];
