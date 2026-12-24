import React, { useMemo } from 'react';
import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { ING03_FINDING_FIELDS, type Ing03Row } from '../../../hooks/useIng03Pages';
import type { Ing03Layout } from '../../../templates/ing03/ing03Columns';
import type { Ing03Outcome, Ing03RowResolution } from './ing03Resolution';
import Ing03ReviewRow, { ING03_FINDING_LABELS, type Ing03EditableField } from './Ing03ReviewRow';

export const OUTCOME_CHIP: Record<Ing03Outcome, { label: string; color: 'success' | 'default' | 'error' }> = {
	received: { label: 'Se recibe', color: 'success' },
	ignored: { label: 'No se carga', color: 'default' },
	error: { label: 'A corregir', color: 'error' }
};

interface Ing03ReviewTableProps {
	rows: Ing03Row[];
	resolutions: Map<string, Ing03RowResolution>;
	/** Columns the order leaves to each animal and how the sheet asked for them, as the paper prints them. */
	layout: Ing03Layout;
	/** The lot codes printed on the sheet (L1, L2…): each line says its own. */
	lots: string[];
	locked: boolean;
	onChange: (id: string, field: Ing03EditableField, value: string) => void;
	onDelete: (id: string) => void;
}

interface ColumnHeader {
	key: string;
	label: string;
	width?: number;
	minWidth?: number;
	center?: boolean;
}

/**
 * The lines of a scanned ING-03 in the canonical SheetGrid spreadsheet layout (matching
 * FullReceptionGrid): single-row sentence-case headers, sticky header, internal scroll, borderless
 * inputs inside bordered cells, and row status + removal in the trailing SheetGridStatusCell.
 */
export const Ing03ReviewTable: React.FC<Ing03ReviewTableProps> = ({
	rows,
	resolutions,
	layout,
	lots,
	locked,
	onChange,
	onDelete
}) => {
	const { headSx, indexSx } = useGridCellStyles();
	const { mixed, needsCategory, severalBreeds, averaged, written } = layout;

	const showPageColumn = useMemo(
		() => new Set(rows.map((r) => r.pageNumber).filter((n): n is number => n !== null)).size > 1,
		[rows]
	);
	const showLotColumn = lots.length > 0;

	const headers = useMemo<ColumnHeader[]>(() => {
		const cols: ColumnHeader[] = [];

		if (showPageColumn) cols.push({ key: 'page', label: 'Hoja', width: 58, center: true });

		cols.push({ key: 'caravana', label: 'Caravana', minWidth: 200 });

		if (mixed) cols.push({ key: 'sexo', label: 'Sexo', width: 76, center: true });

		if (needsCategory) {
			cols.push({
				key: 'cat',
				label: written ? 'Categoría' : 'Cat.',
				width: written ? 150 : 72,
				center: !written
			});
		}

		if (severalBreeds) {
			cols.push({
				key: 'raza',
				label: 'Raza',
				width: written ? 150 : 72,
				center: !written
			});
		}

		if (severalBreeds && written) cols.push({ key: 'pelaje', label: 'Pelaje', width: 135 });

		if (showLotColumn) cols.push({ key: 'lote', label: 'Lote', width: 80, center: true });

		cols.push({ key: 'ec', label: 'EC (1 a 5)', width: 92, center: true });

		if (!averaged) cols.push({ key: 'peso', label: 'Peso (kg)', width: 100 });

		ING03_FINDING_FIELDS.forEach(([field]) => {
			cols.push({
				key: field,
				label: ING03_FINDING_LABELS[field],
				width: field === 'aplomo' ? 72 : field === 'oreja' ? 62 : 56,
				center: true
			});
		});

		return cols;
	}, [showPageColumn, mixed, needsCategory, severalBreeds, averaged, written, showLotColumn]);

	// Index (44) + status/delete (64) + every active data column.
	const minWidth = useMemo(
		() => 108 + headers.reduce((sum, col) => sum + (col.width ?? col.minWidth ?? 120), 0),
		[headers]
	);
	const totalColumns = headers.length + 2;

	return (
		<SheetGrid minWidth={minWidth} maxHeight={{ xs: 480, lg: 'calc(var(--page-height, 100vh) - 320px)' }}>
			<TableHead>
				<TableRow>
					<TableCell align="center" sx={indexSx}>
						#
					</TableCell>
					{headers.map((h) => (
						<TableCell
							key={h.key}
							align={h.center ? 'center' : 'left'}
							sx={{ ...headSx, ...(h.width ? { width: h.width } : { minWidth: h.minWidth }) }}
						>
							{h.label}
						</TableCell>
					))}
					<TableCell sx={{ ...headSx, width: 64, borderRight: 0 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{rows.length === 0 ? (
					<SheetGridEmptyRow colSpan={totalColumns}>
						Todavía no hay renglones en esta hoja.
					</SheetGridEmptyRow>
				) : (
					rows.map((row, index) => (
						<Ing03ReviewRow
							key={row.id}
							row={row}
							index={index}
							result={resolutions.get(row.id)}
							layout={layout}
							showPageColumn={showPageColumn}
							showLotColumn={showLotColumn}
							totalColumns={totalColumns}
							locked={locked}
							onChange={onChange}
							onDelete={onDelete}
						/>
					))
				)}
			</TableBody>
		</SheetGrid>
	);
};

export default Ing03ReviewTable;
