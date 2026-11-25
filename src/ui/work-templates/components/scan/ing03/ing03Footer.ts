import type { Ing03Metadata, Ing03Page, Ing03Row } from '../../../hooks/useIng03Pages';

/**
 * The foot of an ING-03 as the chute wrote it: TOTAL RECIBIDAS (or IDENTIFICADAS) and MUERTOS /
 * CAÍDOS EN VIAJE on the last page, "Caravanas en esta página" on the others. The review proposes
 * from it and checks the lines against it; it never decides on its own: a person reviews it all.
 */
export interface Ing03Footer {
	received: number | null;
	dead: number | null;
}

/** What the foot proposes for the head of the DTE that did not come: "No van a llegar". */
export interface Ing03FooterProposal {
	count: number;
	reason: string;
	/** Shown on the panel: where the proposal comes from. */
	hint: string;
}

const countOf = (raw: string): number | null => {
	const text = raw.trim();

	return /^\d+$/.test(text) ? Number(text) : null;
};

const heads = (n: number) => (n === 1 ? '1 cabeza' : `${n} cabezas`);

const dead = (n: number) => (n === 1 ? '1 muerto' : `${n} muertos`);

export const ing03FooterOf = (metadata: Ing03Metadata): Ing03Footer => ({
	received: countOf(metadata.cabezas_recibidas),
	dead: countOf(metadata.muertos_viaje)
});

const written = (rows: Ing03Row[]) => rows.filter((row) => row.caravana.trim() !== '').length;

/**
 * The dead of the foot, as head of the DTE that will never arrive. Not on a sheet that identifies
 * head already received: a dead one there is a head of the stock, written off from the order.
 */
export const ing03FooterProposalOf = (footer: Ing03Footer, left: number, identifying: boolean): Ing03FooterProposal | null => {
	if (identifying || footer.dead === null || footer.dead <= 0 || left <= 0) return null;

	const count = Math.min(footer.dead, left);

	return {
		count,
		reason: `${count === 1 ? 'Murió' : 'Murieron'} en el viaje (pie de la hoja: ${dead(footer.dead)}).`,
		hint: `Propuesto por el pie de la hoja (${dead(footer.dead)}). Revisalo antes de registrar.`
	};
};

/** Every page of the sheet is loaded: only then the total of the foot is comparable to the lines. */
const allPagesLoaded = (pages: Ing03Page[]): boolean => {
	const total = Math.max(1, ...pages.map((page) => page.hojaTotal ?? 1));
	const present = new Set(pages.map((page) => page.hojaNumero ?? 1));

	return Array.from({ length: total }, (_, i) => i + 1).every((n) => present.has(n));
};

/**
 * What the foot says against what the sheet brings. Warnings, never blockers: a figure misread or
 * a line left out is for the reviewer to settle.
 */
export const ing03FooterWarnings = (
	footer: Ing03Footer,
	pages: Ing03Page[],
	rows: Ing03Row[],
	left: number,
	identifying: boolean
): string[] => {
	const warnings: string[] = [];
	const lines = written(rows);

	if (footer.received !== null && pages.length > 0 && allPagesLoaded(pages) && footer.received !== lines) {
		warnings.push(
			`El pie dice ${footer.received} ${identifying ? 'identificadas' : 'recibidas'} y la hoja trae ${lines} ${lines === 1 ? 'caravana' : 'caravanas'}: revisá si falta un renglón, si sobra uno o si el número se leyó mal.`
		);
	}

	pages
		.filter((page) => page.cabezasPagina !== null && page.cabezasPagina !== written(page.rows))
		.forEach((page) => {
			const read = written(page.rows);
			warnings.push(
				`La hoja ${page.hojaNumero ?? '?'} dice ${page.cabezasPagina} caravanas en esta página y se leyeron ${read}: revisá sus renglones.`
			);
		});

	if (footer.dead !== null && footer.dead > 0) {
		if (identifying) {
			warnings.push(
				`El pie dice ${dead(footer.dead)}: en una hoja de identificación son cabezas ya recibidas que murieron sin caravana. La hoja no los registra: dalos de baja desde la orden («Dar de baja cabezas por identificar»).`
			);
		} else if (left === 0) {
			warnings.push(`El pie dice ${dead(footer.dead)} y la hoja trae todas las cabezas del DTE: revisá el pie.`);
		} else if (footer.dead > left) {
			warnings.push(
				`El pie dice ${dead(footer.dead)} y sólo faltan ${heads(left)} del DTE: se proponen ${left} como «No van a llegar». Revisá el pie.`
			);
		}
	}

	return warnings;
};
