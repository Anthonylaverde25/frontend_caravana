import { useMemo, useState } from 'react';
import { Alert, Box, Button } from '@mui/material';
import {
	Lser01RepairDialog,
	ScanLser01MetadataHeader,
	ScanLser01Table,
	type Lser01Metadata,
	type WorkTemplateScanRow
} from '../../components/scan';
import { fromCodedErrors } from '../../components/scan/issues';
import { emptyLser01Metadata, useLser01Submission } from '../../hooks/useLser01Submission';
import { normalizeDateForInput } from '../../utils/normalizeDateForInput';
import { duplicatedTags, localIssues, pendingRepairErrors, usePendingLoad, validationOf } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ReadRecord, ScanAdapterProps } from '../types';

/** LSER-01: the cows of a batch that start service with a single bull. Saved all or nothing. */
export function Lser01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const [metadata, setMetadata] = useState<Lser01Metadata>(emptyLser01Metadata);
	const [isMetadataOpen, setIsMetadataOpen] = useState(true);
	const [isRepairOpen, setIsRepairOpen] = useState(false);
	const lser01 = useLser01Submission();
	const table = useEditableRows();
	const { rows } = table;

	usePendingLoad(session, code, {
		onReading: (response) => {
			const context = response.context || {};
			setMetadata({
				// The batch ID is pre-printed next to its name; the name resolves it when the ID is unreadable.
				lote_id: context.lote_id ? Number(context.lote_id) || null : null,
				lote: context.lote || '',
				toro_caravana: context.toro_caravana || '',
				planned_start_date: normalizeDateForInput(context.planned_start_date),
				planned_end_date: context.planned_end_date ? normalizeDateForInput(context.planned_end_date) : '',
				responsable: context.responsable || '',
				observaciones: context.observaciones || ''
			});
			table.setRows(
				(response.data?.[0]?.mapped_rows ?? [])
					.map((r, idx) => ({
						id: idx + 1,
						caravana: String(r.caravana?.value ?? '').trim(),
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
					observations: r.observations || '',
					confidence: r.confidence || 0.98
				}))
			);

			if (preset.scenario === 'REPAIR_ERROR') setIsRepairOpen(true);
		}
	});

	const validation = useMemo(() => {
		const errors: string[] = [];
		const warnings: string[] = [];

		if (!metadata.lote_id) errors.push('Elegí el lote de Cría que entra en servicio');

		if (!metadata.toro_caravana.trim()) errors.push('Caravana del toro requerida');

		if (!metadata.planned_start_date) errors.push('Fecha de inicio de servicio requerida');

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

	const handleMetadataChange = <K extends keyof Lser01Metadata>(field: K, value: Lser01Metadata[K]) =>
		setMetadata((prev) => ({ ...prev, [field]: value }));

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
		saveLabel: session.isSaving ? 'Guardando...' : `Confirmar Tropa (${rows.length})`,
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
						onRowChange={handleRowChange}
						onAddRow={() => table.addRow({ id: Date.now(), caravana: '', observations: '' })}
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
