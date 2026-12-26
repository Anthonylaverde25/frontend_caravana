import { useMemo, useState } from 'react';
import { checkDest01 } from '@/core/work-templates/domain/rules/dest01Sheet';
import { Dest01RepairDialog, ScanDest01Workspace, type Dest01Row } from '../../components/scan';
import { fromCodedErrors } from '../../components/scan/issues';
import { dest01SimulatedRow } from '../../components/scan/simulation/dest01SimulatedRow';
import { generateSimulationSvg } from '../../components/scan/simulation/simulationSvgGenerator';
import { pageFromIdentifyResponse, useDest01Pages } from '../../hooks/useDest01Pages';
import { useDest01Submission } from '../../hooks/useDest01Submission';
import { useDest01SourceBatch } from '../../hooks/useDest01SourceBatch';
import { useDest01WeaningOrder } from '../../hooks/useDest01WeaningOrder';
import { localIssues, pendingRepairErrors, usePendingLoad } from '../shared';
import type { ReadRecord, ScanAdapterProps } from '../types';

/** DEST-01: weaning of calves into one or several weaning batches. Saved all or nothing, every page. */
export function Dest01ScanAdapter({ code, session, children }: ScanAdapterProps) {
	const dest01 = useDest01Pages();
	const submission = useDest01Submission();
	// The calves leave from the batch they sit in: that batch, not the paper's text, is the note.
	const source = useDest01SourceBatch(dest01.rows, dest01.metadata.lote_origen);
	const order = useDest01WeaningOrder(dest01);
	const [isRepairOpen, setIsRepairOpen] = useState(false);

	usePendingLoad(session, code, {
		onReading: (response, file) => {
			dest01.startWith(pageFromIdentifyResponse(response, file.name, URL.createObjectURL(file)));
		},
		onSimulation: (preset, svgUrl) => {
			const page = (context: ReadRecord, rows: ReadRecord[], fileName: string, svg: string) =>
				pageFromIdentifyResponse(
					{ context, data: [{ mapped_rows: rows.map(dest01SimulatedRow) }] },
					fileName,
					svg
				);

			if (preset.pages && preset.pages.length > 0) {
				const [first, second] = preset.pages;
				dest01.startWith(page(first.metadata, first.rows, first.fileName, svgUrl));

				if (second) {
					const secondSvg = generateSimulationSvg(preset, 2, preset.pages.length);
					dest01.addPage(page(second.metadata, second.rows, second.fileName, secondSvg));
				}
			} else {
				const fileName = `simulacion-${preset.templateCode.toLowerCase()}.svg`;
				dest01.startWith(page(preset.context, preset.rows, fileName, svgUrl));
			}

			if (preset.scenario === 'REPAIR_ERROR') setIsRepairOpen(true);
		}
	});

	const validation = useMemo(() => checkDest01(dest01, order), [dest01, order]);

	const issues = useMemo(() => {
		const { header, byRow } = pendingRepairErrors(submission.repair);
		return [
			...localIssues(validation, session.errorMessage),
			...fromCodedErrors(
				header,
				byRow,
				dest01.rows.map((r) => ({ id: r.id, tag: r.caravana }))
			)
		];
	}, [validation, session.errorMessage, submission.repair, dest01.rows]);

	const handleRowChange = (id: string, field: keyof Dest01Row, value: string) => {
		if (submission.repair) submission.markRowEdited(id);

		dest01.updateRow(id, field, value);
	};

	const save = async () => {
		const status = await session.runSave('DEST-01', 'Error al procesar la planilla DEST-01.', () =>
			submission.submit(
				{ ...dest01.metadata, lote_origen: source.noteName },
				{
					mode: dest01.destinationMode,
					target: dest01.target,
					perAnimalKeys: dest01.perAnimalNames.map((entry) => entry.key),
					perAnimalTargets: dest01.perAnimalTargets,
					weaningOrderId: order.order?.id ?? null
				},
				dest01.rows,
				dest01.weighingIncident
			)
		);

		// All or nothing: a blocked load waits on the intermediate repair screen.
		if (status === 'saved') setIsRepairOpen(false);

		if (status === 'blocked') setIsRepairOpen(true);
	};

	return children({
		validation,
		issues,
		canSave: true,
		saveLabel: session.isSaving ? 'Guardando...' : `Confirmar Destete (${validation.validRowsCount})`,
		onSave: save,
		isBusy: false,
		workspace: (
			<ScanDest01Workspace
				state={dest01}
				order={order}
				repair={submission.repair}
				isRepairOpen={isRepairOpen}
				onOpenRepair={() => setIsRepairOpen(true)}
				onRowChange={handleRowChange}
				onPreviewPage={session.setFilePreviewUrl}
				isSaving={session.isSaving}
			/>
		),
		dialogs: (
			<Dest01RepairDialog
				open={isRepairOpen}
				repair={submission.repair}
				state={dest01}
				orderCode={order.order?.code ?? null}
				showCategory={order.order?.category_mode !== 'KEEP'}
				onRowChange={handleRowChange}
				issues={issues}
				isSaving={session.isSaving}
				onRetry={save}
				onBack={() => setIsRepairOpen(false)}
			/>
		)
	});
}
