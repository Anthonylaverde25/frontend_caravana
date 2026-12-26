import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { checkTor01, toTor01Payload, withSampleTaken } from '@/core/work-templates/domain/rules/tor01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';
import { ScanTor01MetadataHeader, ScanTor01Table, type Tor01Metadata } from '../../components/scan';
import { localIssues, usePendingLoad } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ScanAdapterProps } from '../types';
import { emptyTor01Metadata, newTor01Row, tor01FromReading, tor01FromSimulation } from './tor01Mapping';

/** TOR-01: andrological examination of bulls, with scraping and serology samples. */
export function Tor01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const [metadata, setMetadata] = useState<Tor01Metadata>(emptyTor01Metadata);
	const [isMetadataOpen, setIsMetadataOpen] = useState(true);
	const table = useEditableRows();
	const { rows } = table;

	usePendingLoad(session, code, {
		onReading: (response) => {
			const read = tor01FromReading(response);
			setMetadata(read.metadata);
			table.setRows(read.rows);
		},
		onSimulation: (preset) => {
			setMetadata(tor01FromSimulation(preset));
			table.setRows(preset.rows);
		}
	});

	const validation = useMemo(() => checkTor01(rows), [rows]);

	const save = async () => {
		await session.runSave('TOR-01', 'Error al persistir la planilla andrológica TOR-01.', () =>
			scannedSheetRepository.confirmTor01(toTor01Payload(metadata, rows))
		);
	};

	return children({
		validation,
		issues: localIssues(validation, session.errorMessage),
		canSave: true,
		saveLabel: session.isSaving ? 'Guardando...' : `Confirmar Tropa (${rows.length})`,
		onSave: save,
		isBusy: false,
		workspace: (
			<>
				<ScanTor01MetadataHeader
					metadata={metadata}
					onChange={(field, value) => setMetadata((prev) => ({ ...prev, [field]: value }))}
					isOpen={isMetadataOpen}
					onToggle={() => setIsMetadataOpen((prev) => !prev)}
				/>
				<Box sx={{ p: 2 }}>
					<ScanTor01Table
						rows={rows}
						onRowChange={table.changeCell}
						onAddRow={() => table.addRow(newTor01Row(rows.length + 1))}
						onDeleteRow={table.deleteRow}
						onBulkScrape={() => table.setRows((prev) => withSampleTaken(prev, 'scrape'))}
						onBulkSerology={() => table.setRows((prev) => withSampleTaken(prev, 'serology'))}
					/>
				</Box>
			</>
		),
		dialogs: null
	});
}
