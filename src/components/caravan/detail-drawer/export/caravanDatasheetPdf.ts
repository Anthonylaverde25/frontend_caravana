import jsPDF from 'jspdf';
import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import {
	datasheetFilename,
	EMPTY,
	formatAnimalIdentifier,
	formatAnimalStatus,
	formatDateTime,
	formatSex,
	formatText
} from './caravanDatasheetFormatters';
import { createPdfCursor, PDF_COLORS } from './caravanDatasheetPdfPrimitives';
import { renderIdentitySection, renderReproductionSection, renderWeightsSection } from './caravanDatasheetPdfSections';
import {
	renderHealthSection,
	renderLineageSection,
	renderTraceabilitySection
} from './caravanDatasheetPdfExtraSections';

function drawDocumentHeader(doc: jsPDF, ds: CaravanDatasheet): number {
	const pageWidth = doc.internal.pageSize.getWidth();
	const marginX = 14;

	doc.setFillColor(...PDF_COLORS.bannerBg);
	doc.rect(0, 0, pageWidth, 24, 'F');

	doc.setFont('helvetica', 'bold');
	doc.setFontSize(11);
	doc.setTextColor(255, 255, 255);
	doc.text(formatText(ds.company.name || 'GANADERO | Gestión Ganadera'), marginX, 10);

	doc.setFont('helvetica', 'normal');
	doc.setFontSize(8);
	doc.setTextColor(...PDF_COLORS.bannerSub);
	const companyMeta = [
		ds.company.cuit ? `CUIT: ${ds.company.cuit}` : null,
		ds.company.renspa ? `RENSPA: ${ds.company.renspa}` : null
	]
		.filter(Boolean)
		.join(' · ');

	if (companyMeta) {
		doc.text(companyMeta, marginX, 16);
	}

	doc.text(`Emitido: ${formatDateTime(ds.generated_at)}`, pageWidth - marginX, 10, { align: 'right' });
	doc.text('Ficha Técnica Individual', pageWidth - marginX, 16, { align: 'right' });

	const identifier = formatAnimalIdentifier(ds.animal);
	const status = formatAnimalStatus(ds.animal);
	const subtitle = [
		formatSex(ds.animal.sex),
		ds.animal.category_name || EMPTY,
		ds.animal.batch_name || 'Sin lote'
	].join(' · ');

	doc.setTextColor(...PDF_COLORS.sectionHeader);
	doc.setFont('helvetica', 'bold');
	doc.setFontSize(15);
	doc.text(`Caravana ${identifier}`, marginX, 34);

	doc.setFont('helvetica', 'normal');
	doc.setFontSize(9);
	doc.setTextColor(...PDF_COLORS.mutedText);
	doc.text(subtitle, marginX, 40);

	doc.setFont('helvetica', 'bold');
	doc.setFontSize(9);
	doc.setTextColor(...PDF_COLORS.bodyText);
	doc.text(`Estado: ${status}`, pageWidth - marginX, 34, { align: 'right' });

	return 47;
}

function applyPageFooters(doc: jsPDF, ds: CaravanDatasheet): void {
	const totalPages = doc.getNumberOfPages();
	const pageWidth = doc.internal.pageSize.getWidth();
	const pageHeight = doc.internal.pageSize.getHeight();
	const identifier = formatAnimalIdentifier(ds.animal);

	for (let page = 1; page <= totalPages; page += 1) {
		doc.setPage(page);
		doc.setFont('helvetica', 'normal');
		doc.setFontSize(7.5);
		doc.setTextColor(...PDF_COLORS.mutedText);
		doc.text(`Ficha Técnica · Caravana ${identifier}`, 14, pageHeight - 8);
		doc.text(`Página ${page} de ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
		doc.text(formatText(ds.company.name || 'Sistema Ganadero'), pageWidth - 14, pageHeight - 8, {
			align: 'right'
		});
	}
}

export function buildCaravanDatasheetPdf(datasheet: CaravanDatasheet): jsPDF {
	const doc = new jsPDF({
		orientation: 'portrait',
		unit: 'mm',
		format: 'a4'
	});

	const ctx = createPdfCursor(doc);
	ctx.y = drawDocumentHeader(doc, datasheet);

	renderIdentitySection(ctx, datasheet);
	renderWeightsSection(ctx, datasheet);
	renderReproductionSection(ctx, datasheet);
	renderHealthSection(ctx, datasheet);
	renderLineageSection(ctx, datasheet);
	renderTraceabilitySection(ctx, datasheet);

	applyPageFooters(doc, datasheet);
	return doc;
}

export function downloadCaravanDatasheetPdf(datasheet: CaravanDatasheet): void {
	const doc = buildCaravanDatasheetPdf(datasheet);
	doc.save(datasheetFilename(datasheet, 'pdf'));
}

export function printCaravanDatasheetPdf(datasheet: CaravanDatasheet): void {
	const doc = buildCaravanDatasheetPdf(datasheet);
	doc.autoPrint();

	const blob = doc.output('blob');
	const url = URL.createObjectURL(blob);

	const printWindow = window.open(url, '_blank');

	if (printWindow) {
		window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
		return;
	}

	// Fallback when popups are blocked: print through a hidden iframe.
	const iframe = document.createElement('iframe');
	iframe.style.position = 'fixed';
	iframe.style.width = '0';
	iframe.style.height = '0';
	iframe.style.border = '0';
	iframe.style.visibility = 'hidden';
	iframe.src = url;
	iframe.onload = () => {
		iframe.contentWindow?.focus();
		iframe.contentWindow?.print();
		window.setTimeout(() => {
			iframe.remove();
			URL.revokeObjectURL(url);
		}, 60_000);
	};
	document.body.appendChild(iframe);
}
