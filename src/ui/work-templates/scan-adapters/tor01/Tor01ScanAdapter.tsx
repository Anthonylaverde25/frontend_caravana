import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import axiosInstance from '@/utils/axios';
import { ScanTor01MetadataHeader, ScanTor01Table, type Tor01Metadata } from '../../components/scan';
import { localIssues, usePendingLoad, validationOf } from '../shared';
import { useEditableRows } from '../useEditableRows';
import type { ScanAdapterProps } from '../types';
import { emptyTor01Metadata, newTor01Row, tor01FromReading, tor01FromSimulation, tor01Payload } from './tor01Mapping';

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

	const validation = useMemo(() => {
		const errors: string[] = [];
		const warnings: string[] = [];

		if (rows.length === 0) {
			errors.push('Sin toros registrados en la planilla');
		} else {
			const emptyCaravanas = rows.filter((r) => !r.caravana.trim());

			if (emptyCaravanas.length > 0) {
				errors.push(`${emptyCaravanas.length} toro(s) sin identificación de caravana`);
			}

			const lowCeBulls = rows.filter((r) => r.ce_cm !== '' && r.ce_cm !== null && Number(r.ce_cm) < 28.0);

			if (lowCeBulls.length > 0) {
				warnings.push(`${lowCeBulls.length} toro(s) con CE < 28 cm (umbral mínimo Carrillo)`);
			}

			const missingScrapeTubes = rows.filter((r) => r.scrape_collected && !r.scrape_tube?.trim());

			if (missingScrapeTubes.length > 0) {
				warnings.push(`${missingScrapeTubes.length} muestra(s) de raspaje sin N° de tubo`);
			}
		}

		return validationOf(errors, warnings, rows.filter((r) => r.caravana.trim() !== '').length);
	}, [rows]);

	const save = async () => {
		await session.runSave('TOR-01', 'Error al persistir la planilla andrológica TOR-01.', async () => {
			const response = await axiosInstance.post('/work-templates/tor-01/process', tor01Payload(metadata, rows));
			return response.data.data;
		});
	};

	/** Marks a sample as taken on every bull, numbering the tubes that have none. */
	const markAllSamples = (
		taken: 'scrape_collected' | 'serology_collected',
		tube: 'scrape_tube' | 'serology_tube',
		prefix: string
	) =>
		table.setRows((prev) =>
			prev.map((r, idx) => ({
				...r,
				[taken]: true,
				[tube]: r[tube] || `${prefix}-${String(idx + 1).padStart(2, '0')}`
			}))
		);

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
						onBulkScrape={() => markAllSamples('scrape_collected', 'scrape_tube', 'R')}
						onBulkSerology={() => markAllSamples('serology_collected', 'serology_tube', 'S')}
					/>
				</Box>
			</>
		),
		dialogs: null
	});
}
