import { type RefObject, useEffect, useState } from 'react';

/** What a column is when its row is drawn as a card. */
export type ColumnRole = 'hidden' | 'leading' | 'title' | 'field' | 'actions' | 'trailing';

export interface TableColumn {
	label: string;
	role: ColumnRole;
}

export interface TableColumns {
	columns: TableColumn[];
	/** The header still has something to use: a sort, or the "select all" checkbox. */
	hasControls: boolean;
}

const NONE: TableColumns = { columns: [], hasControls: false };
const NAME = /^(nombre|actividad|categoría|tipo de pesaje|estado dentario)$/i;
const CONTROLS = 'button, input, .MuiTableSortLabel-root';

/** The first named column; in a catalogue, the name that follows the code. */
function findTitle(labels: string[]): number {
	const code = labels.findIndex((label) => /^código$/i.test(label));

	if (code !== -1 && NAME.test(labels[code + 1] ?? '')) return code + 1;

	return labels.findIndex((label) => label !== '' && label !== '#');
}

function readColumns(head: HTMLTableSectionElement | null): TableColumns {
	const cells = head?.rows.length === 1 ? [...head.rows[0].cells] : [];

	// Two header rows or merged titles do not name one column each: that table keeps its shape.
	if (cells.length < 3 || cells.some((cell) => cell.colSpan > 1)) return NONE;

	const labels = cells.map((cell) => (cell.textContent ?? '').trim());
	const titleIndex = findTitle(labels);

	if (titleIndex === -1) return NONE;

	const roleOf = (label: string, index: number): ColumnRole => {
		if (index === titleIndex) return 'title';

		if (label === '#' && !cells[index].querySelector('input')) return 'hidden';

		if (index < titleIndex && label === '') return 'leading';

		if (/^(acci(ón|ones)|próximo paso)$/i.test(label)) return 'actions';

		return label === '' && index === cells.length - 1 ? 'trailing' : 'field';
	};

	return {
		columns: labels.map((label, index) => ({ label, role: roleOf(label, index) })),
		hasControls: cells.some((cell) => cell.querySelector(CONTROLS))
	};
}

/** The columns of the table inside `ref`, read from its header and kept up to date with it. */
export function useTableColumns(ref: RefObject<HTMLElement | null>, enabled: boolean): TableColumns {
	const [found, setFound] = useState<TableColumns>(NONE);

	useEffect(() => {
		const container = ref.current;

		if (!enabled || !container) return undefined;

		const update = () => {
			const next = readColumns(container.querySelector('table')?.tHead ?? null);
			setFound((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
		};
		update();

		// The body is not watched: its changes never rename a column.
		const observer = new MutationObserver(update);
		const head = container.querySelector('table')?.tHead;

		if (head) observer.observe(head, { childList: true, characterData: true, subtree: true });

		return () => observer.disconnect();
	}, [ref, enabled]);

	return enabled ? found : NONE;
}
