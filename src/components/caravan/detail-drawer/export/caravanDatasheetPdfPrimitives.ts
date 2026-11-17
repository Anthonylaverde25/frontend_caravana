import type jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfCursor {
	doc: jsPDF;
	y: number;
	marginX: number;
	contentWidth: number;
	pageHeight: number;
}

type JsPdfWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

export const PDF_COLORS = {
	bannerBg: [30, 41, 59] as [number, number, number],
	bannerSub: [203, 213, 225] as [number, number, number],
	sectionHeader: [15, 23, 42] as [number, number, number],
	tableHead: [51, 65, 85] as [number, number, number],
	bodyText: [30, 41, 59] as [number, number, number],
	mutedText: [100, 116, 139] as [number, number, number],
	border: [226, 232, 240] as [number, number, number],
	zebra: [248, 250, 252] as [number, number, number],
	noticeBg: [241, 245, 249] as [number, number, number]
};

export function createPdfCursor(doc: jsPDF): PdfCursor {
	const marginX = 14;
	const pageWidth = doc.internal.pageSize.getWidth();
	return {
		doc,
		y: 14,
		marginX,
		contentWidth: pageWidth - marginX * 2,
		pageHeight: doc.internal.pageSize.getHeight()
	};
}

export function ensureSpace(ctx: PdfCursor, minHeight: number): void {
	if (ctx.y + minHeight > ctx.pageHeight - 18) {
		ctx.doc.addPage();
		ctx.y = 16;
	}
}

export function drawSectionHeading(ctx: PdfCursor, title: string): void {
	ensureSpace(ctx, 18);
	const { doc, marginX, contentWidth } = ctx;
	doc.setFont('helvetica', 'bold');
	doc.setFontSize(10.5);
	doc.setTextColor(...PDF_COLORS.sectionHeader);
	doc.text(title, marginX, ctx.y);

	doc.setDrawColor(...PDF_COLORS.border);
	doc.setLineWidth(0.3);
	doc.line(marginX, ctx.y + 2, marginX + contentWidth, ctx.y + 2);
	ctx.y += 6;
}

export function drawSubtitle(ctx: PdfCursor, text: string): void {
	ensureSpace(ctx, 10);
	ctx.doc.setFont('helvetica', 'bold');
	ctx.doc.setFontSize(8.5);
	ctx.doc.setTextColor(...PDF_COLORS.mutedText);
	ctx.doc.text(text, ctx.marginX, ctx.y);
	ctx.y += 4;
}

export function drawNotice(ctx: PdfCursor, message: string): void {
	ensureSpace(ctx, 12);
	const { doc, marginX, contentWidth } = ctx;
	doc.setFillColor(...PDF_COLORS.noticeBg);
	doc.roundedRect(marginX, ctx.y - 1, contentWidth, 8.5, 1.5, 1.5, 'F');
	doc.setFont('helvetica', 'italic');
	doc.setFontSize(8);
	doc.setTextColor(...PDF_COLORS.mutedText);
	doc.text(message, marginX + 3, ctx.y + 4.5);
	ctx.y += 12;
}

export function drawKeyValuePairs(ctx: PdfCursor, pairs: readonly (readonly [string, string])[]): void {
	const rows: string[][] = [];
	for (let i = 0; i < pairs.length; i += 2) {
		const left = pairs[i];
		const right = pairs[i + 1];
		rows.push([left[0], left[1], right ? right[0] : '', right ? right[1] : '']);
	}

	ensureSpace(ctx, 18);
	autoTable(ctx.doc, {
		startY: ctx.y,
		body: rows,
		theme: 'plain',
		styles: {
			fontSize: 8,
			cellPadding: { top: 1.8, right: 2.5, bottom: 1.8, left: 2.5 },
			textColor: PDF_COLORS.bodyText,
			lineColor: PDF_COLORS.border,
			lineWidth: 0.1
		},
		columnStyles: {
			0: { fontStyle: 'bold', textColor: PDF_COLORS.mutedText, cellWidth: 32 },
			1: { cellWidth: ctx.contentWidth / 2 - 32 },
			2: { fontStyle: 'bold', textColor: PDF_COLORS.mutedText, cellWidth: 32 },
			3: { cellWidth: ctx.contentWidth / 2 - 32 }
		},
		margin: { left: ctx.marginX, right: ctx.marginX, bottom: 18 }
	});

	const finalY = (ctx.doc as JsPdfWithTable).lastAutoTable?.finalY ?? ctx.y;
	ctx.y = finalY + 5;
}

export function drawDataTable(ctx: PdfCursor, head: string[], body: string[][]): void {
	ensureSpace(ctx, 20);
	autoTable(ctx.doc, {
		startY: ctx.y,
		head: [head],
		body,
		theme: 'striped',
		headStyles: {
			fillColor: PDF_COLORS.tableHead,
			textColor: [255, 255, 255],
			fontStyle: 'bold',
			fontSize: 7.5,
			cellPadding: 2.2
		},
		bodyStyles: {
			textColor: PDF_COLORS.bodyText,
			fontSize: 7.5,
			cellPadding: 2
		},
		alternateRowStyles: {
			fillColor: PDF_COLORS.zebra
		},
		margin: { left: ctx.marginX, right: ctx.marginX, bottom: 18 }
	});

	const finalY = (ctx.doc as JsPdfWithTable).lastAutoTable?.finalY ?? ctx.y;
	ctx.y = finalY + 5.5;
}
