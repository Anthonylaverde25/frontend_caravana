import { useMemo, useState } from 'react';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { ScanIng01MetadataHeader, type Ing01Metadata } from '../../components/scan/ing01/ScanIng01MetadataHeader';
import { ScanIng01Table } from '../../components/scan/ing01/ScanIng01Table';
import { canSaveScannedSheet } from '../../utils/scanSaveSupport';
import { duplicatedTags, localIssues, usePendingLoad, validationOf } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ScanAdapterProps } from '../types';
import { emptyIng01Metadata, ing01FromReading, ing01FromSimulation, ing01Payload } from './ing01Mapping';

/**
 * ING-01 (direct purchase) and every sheet without a review of its own (REP-01, REP-02, MON-01,
 * OP-*): those show the generic table and, without a save flow, the "not supported" notice.
 */
export function Ing01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const { activeCompanyId, companies } = useCompany();
	const { data: activities = [] } = useActivities(activeCompanyId);
	const activeCompany = useMemo(
		() => companies?.find((c) => c.id === activeCompanyId) || null,
		[companies, activeCompanyId]
	);

	const [metadata, setMetadata] = useState<Ing01Metadata>(emptyIng01Metadata);
	const table = useEditableRows();
	const { rows } = table;
	const canSave = canSaveScannedSheet(code);

	usePendingLoad(session, code, {
		onReading: (response) => {
			const read = ing01FromReading(response);
			setMetadata(read.metadata);
			table.setRows(read.rows);
		},
		onSimulation: (preset) => {
			setMetadata(ing01FromSimulation(preset));
			table.setRows(preset.rows);
		}
	});

	const validation = useMemo(() => {
		const errors: string[] = [];
		const warnings: string[] = [];

		if (!metadata.batchName.trim()) {
			errors.push('Nombre de lote de destino requerido');
		}

		if (rows.length === 0) {
			errors.push('Sin animales registrados en la planilla');
		} else {
			const emptyCaravanas = rows.filter((r) => !r.caravana.trim());

			if (emptyCaravanas.length > 0) {
				errors.push(`${emptyCaravanas.length} animal(es) sin caravana/TAG`);
			}

			const duplicates = duplicatedTags(rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean));

			if (duplicates.length > 0) {
				warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);
			}

			const zeroWeights = rows.filter((r) => r.entry_weight !== '' && Number(r.entry_weight) <= 0);

			if (zeroWeights.length > 0) {
				warnings.push(`${zeroWeights.length} animal(es) con peso 0 kg`);
			}
		}

		return validationOf(errors, warnings, rows.filter((r) => r.caravana.trim() !== '').length);
	}, [metadata.batchName, rows]);

	const save = async () => {
		// A sheet without its own save flow must never reach the generic troop entry.
		if (!canSave) return;

		await session.runSave('ING-01', 'Error al persistir la transacción.', async () => {
			const response = await axiosInstance.post('/work-templates/ing-01/process', ing01Payload(metadata, rows));
			return response.data.data;
		});
	};

	return children({
		validation,
		issues: localIssues(validation, session.errorMessage),
		canSave,
		saveLabel: session.isSaving ? 'Guardando...' : `Confirmar Tropa (${rows.length})`,
		onSave: save,
		isBusy: false,
		workspace: (
			<>
				<ScanIng01MetadataHeader
					metadata={metadata}
					onChange={(field, value) => setMetadata((prev) => ({ ...prev, [field]: value }))}
					activityNames={activities.map((a) => a.name)}
					inheritedRenspa={activeCompany?.renspa}
				/>
				<ScanIng01Table
					rows={rows}
					onRowChange={table.changeCell}
					onAddRow={() =>
						table.addRow({
							id: Date.now(),
							caravana: '',
							category: '',
							sex: 'M',
							breed: '',
							teeth: '',
							entry_weight: '',
							observations: ''
						})
					}
					onDeleteRow={table.deleteRow}
				/>
			</>
		),
		dialogs: null
	});
}
