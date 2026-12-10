import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button } from '@mui/material';
import {
	Lser01RepairDialog,
	ScanLser01MetadataHeader,
	ScanLser01Table,
	type Lser01Metadata,
	type WorkTemplateScanRow
} from '../../components/scan';
import { fromCodedErrors } from '../../components/scan/issues';
import { emptyLser01Metadata, splitBullTags, useLser01Submission } from '../../hooks/useLser01Submission';
import { useLser01Order } from '../../templates/lser01/useLser01Order';
import { normalizeDateForInput } from '../../utils/normalizeDateForInput';
import { duplicatedTags, localIssues, pendingRepairErrors, usePendingLoad, validationOf } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ReadRecord, ScanAdapterProps } from '../types';

/**
 * LSER-01 (Potreros 2.8): the sheet of a planned natural service. Confirming starts that order with
 * the bulls and females written on it. Saved all or nothing.
 */
export function Lser01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const [metadata, setMetadata] = useState<Lser01Metadata>(emptyLser01Metadata);
	const [isMetadataOpen, setIsMetadataOpen] = useState(true);
	const [isRepairOpen, setIsRepairOpen] = useState(false);
	const lser01 = useLser01Submission();
	const table = useEditableRows();
	const sheet = useLser01Order(metadata.service_order_id);
	const { rows } = table;

	usePendingLoad(session, code, {
		onReading: (response) => {
			const context = response.context || {};
			const paddockId = Number(context.potrero_id);
			setMetadata({
				// The order ID is pre-printed next to its code; the code resolves it when the ID is unreadable.
				service_order_id: context.service_order_id ? Number(context.service_order_id) || null : null,
				orden: context.orden || '',
				start_date: context.start_date ? normalizeDateForInput(context.start_date) : emptyLser01Metadata().start_date,
				paddock_id: Number.isInteger(paddockId) && paddockId > 0 ? paddockId : null,
				potrero: context.potrero || '',
				toros: splitBullTags(context.toros),
				responsable: context.responsable || '',
				observaciones: context.observaciones || ''
			});
			table.setRows(
				(response.data?.[0]?.mapped_rows ?? [])
					.map((r, idx) => ({
						id: idx + 1,
						caravana: String(r.caravana?.value ?? '').trim(),
						lote_id: String(r.lote_id?.value ?? '').trim(),
						observations: r.observations?.value || '',
						confidence: r.caravana?.confidence ?? 0.95
					}))
					.filter((r: WorkTemplateScanRow) => r.caravana !== '')
			);
		},
		onSimulation: (preset) => {
			setMetadata({ ...emptyLser01Metadata(), ...preset.context });
			table.setRows(
				preset.rows.map((r: ReadRecord, idx: number) => ({
					id: r.id || idx + 1,
					caravana: r.caravana,
					lote_id: r.lote_id != null ? String(r.lote_id) : '',
					observations: r.observations || '',
					confidence: r.confidence || 0.98
				}))
			);

			if (preset.scenario === 'REPAIR_ERROR') setIsRepairOpen(true);
		}
	});

	// A batch written by name instead of its ID (or a simulated sheet) resolves to the order's batch.
	useEffect(() => {
		if (sheet.batches.length === 0) return;

		const idOf = (written: string) => sheet.batches.find((b) => b.name.trim().toLowerCase() === written.trim().toLowerCase())?.id;
		const pending = rows.some((r) => r.lote_id && !/^\d+$/.test(r.lote_id.trim()) && idOf(r.lote_id));

		if (pending) {
			table.setRows(
				rows.map((r) => {
					const id = r.lote_id && !/^\d+$/.test(r.lote_id.trim()) ? idOf(r.lote_id) : undefined;
					return id ? { ...r, lote_id: String(id) } : r;
				})
			);
		}
	}, [sheet.batches, rows, table.setRows]);

	const validation = useMemo(() => {
		const errors: string[] = [];
		const warnings: string[] = [];

		if (!metadata.service_order_id) errors.push('Elegí la orden de servicio planificada de la planilla');

		if (metadata.toros.length === 0) errors.push('Anotá los toros que salieron');

		if (!metadata.start_date) errors.push('Fecha de salida de los toros requerida');

		const unreadable = rows.filter((r) => r.caravana.trim() && r.lote_id?.trim() && !/^\d+$/.test(r.lote_id.trim()));

		if (unreadable.length > 0)
			errors.push(`Lote ilegible en ${unreadable.map((r) => r.caravana).join(', ')}: elegí el lote de la orden`);

		const femaleTags = rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

		if (femaleTags.length === 0) errors.push('Sin vientres registrados en la planilla');

		const duplicates = duplicatedTags(femaleTags);

		if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

		return validationOf(errors, warnings, femaleTags.length);
	}, [metadata, rows]);

	const issues = useMemo(() => {
		const { header, byRow } = pendingRepairErrors(lser01.repair);
		return [
			...localIssues(validation, session.errorMessage),
			...fromCodedErrors(
				header,
				byRow,
				rows.map((r, i) => ({ id: lser01.rowKey(r, i), tag: r.caravana }))
			)
		];
	}, [validation, session.errorMessage, lser01.repair, lser01.rowKey, rows]);

	// Stable: the header resolves the order and the paddock by what was read inside effects.
	const handleMetadataChange = useCallback(
		<K extends keyof Lser01Metadata>(field: K, value: Lser01Metadata[K]) =>
			setMetadata((prev) => ({ ...prev, [field]: value })),
		[]
	);

	const handleRowChange = (index: number, field: keyof WorkTemplateScanRow, value: unknown) => {
		if (lser01.repair && rows[index]) lser01.markRowEdited(rows[index], index);

		table.changeCell(index, field, value);
	};

	const save = async () => {
		const status = await session.runSave('LSER-01', 'Error al procesar la planilla LSER-01.', () =>
			lser01.submit(metadata, rows)
		);

		// All or nothing: a blocked load waits on the intermediate repair screen.
		if (status === 'saved') setIsRepairOpen(false);

		if (status === 'blocked') setIsRepairOpen(true);
	};

	return children({
		validation,
		issues,
		canSave: true,
		saveLabel: session.isSaving ? 'Guardando...' : `Iniciar servicio (${rows.length})`,
		onSave: save,
		isBusy: false,
		workspace: (
			<>
				<ScanLser01MetadataHeader
					metadata={metadata}
					onChange={handleMetadataChange}
					isOpen={isMetadataOpen}
					onToggle={() => setIsMetadataOpen((prev) => !prev)}
					headerErrors={lser01.repair?.headerErrors}
					sheet={sheet}
				/>
				<Box sx={{ p: 2 }}>
					{lser01.repair && !isRepairOpen && (
						<Alert
							severity="error"
							sx={{ mb: 2, borderRadius: '6px' }}
							action={
								<Button
									color="inherit"
									size="small"
									onClick={() => setIsRepairOpen(true)}
								>
									Abrir reparación
								</Button>
							}
						>
							La carga está bloqueada hasta reparar la planilla.
						</Alert>
					)}
					<ScanLser01Table
						rows={rows}
						batches={sheet.batches}
						onRowChange={handleRowChange}
						onAddRow={() => table.addRow({ id: Date.now(), caravana: '', lote_id: '', observations: '' })}
						onDeleteRow={table.deleteRow}
						rowErrorsById={lser01.repair?.rowErrorsById}
						editedRowIds={lser01.repair?.editedRowIds}
						rowKey={lser01.rowKey}
					/>
				</Box>
			</>
		),
		dialogs: (
			<Lser01RepairDialog
				open={isRepairOpen}
				repair={lser01.repair}
				metadata={metadata}
				onMetadataChange={handleMetadataChange}
				sheet={sheet}
				rows={rows}
				onRowChange={handleRowChange}
				onDeleteRow={table.deleteRow}
				rowKey={lser01.rowKey}
				issues={issues}
				isSaving={session.isSaving}
				onRetry={save}
				onBack={() => setIsRepairOpen(false)}
			/>
		)
	});
}
