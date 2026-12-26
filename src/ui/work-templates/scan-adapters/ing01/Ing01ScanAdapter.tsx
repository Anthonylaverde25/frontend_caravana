import { useMemo, useState } from 'react';
import type { Ing01Metadata } from '@/core/work-templates/domain/entities/TroopSheet';
import { checkIng01, toIng01Payload } from '@/core/work-templates/domain/rules/ing01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';
import { useCompany } from '@/contexts/CompanyContext';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { ScanIng01MetadataHeader } from '../../components/scan/ing01/ScanIng01MetadataHeader';
import { ScanIng01Table } from '../../components/scan/ing01/ScanIng01Table';
import { canSaveScannedSheet } from '../../utils/scanSaveSupport';
import { localIssues, usePendingLoad } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ScanAdapterProps } from '../types';
import { emptyIng01Metadata, ing01FromReading, ing01FromSimulation } from './ing01Mapping';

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

	const validation = useMemo(() => checkIng01(metadata, rows), [metadata, rows]);

	const save = async () => {
		// A sheet without its own save flow must never reach the generic troop entry.
		if (!canSave) return;

		await session.runSave('ING-01', 'Error al persistir la transacción.', () =>
			scannedSheetRepository.confirmIng01(toIng01Payload(metadata, rows))
		);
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
