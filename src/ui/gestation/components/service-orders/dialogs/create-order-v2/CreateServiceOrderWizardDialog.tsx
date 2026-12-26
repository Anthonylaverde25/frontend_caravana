import React, { useEffect, useMemo, useRef } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import type { OrderSheetMode } from '@/core/service-orders/domain/entities/OrderSheet';
import { indexLotFemales } from '@/core/service-orders/domain/rules/lotFemales';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { PendingTactoFemale, usePendingTactoFemales } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { useCreateOrderV2Wizard } from './useCreateOrderV2Wizard';
import { useOrderSheetDetails } from './useOrderSheetDetails';
import CreateServiceOrderFullScreenDialog from './CreateServiceOrderFullScreenDialog';

const NOBODY: ReadonlyMap<number, PendingTactoFemale> = new Map();

interface CreateServiceOrderWizardDialogProps {
	open: boolean;
	mode: OrderSheetMode;
	onClose: () => void;
	/** Batch ticked when the sheet opens (e.g. a batch asked for an LSER-01 sheet without a planned order). */
	initialBatchId?: number | null;
}

/** "Nueva orden" and "Registrar orden": the data and the state of the full-screen sheet. */
export const CreateServiceOrderWizardDialog: React.FC<CreateServiceOrderWizardDialogProps> = ({
	open,
	mode,
	onClose,
	initialBatchId = null
}) => {
	const { activeCompanyId, activeEmployeeId } = useCompany();
	const { data: allCaravans = [], isLoading: isLoadingCaravans } = useCaravans(open ? activeCompanyId : null, 'all');
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches(undefined, undefined, 'own');
	const { data: owingTacto = NOBODY, isLoading: isLoadingTacto } = usePendingTactoFemales(open);

	const selection = useCreateOrderV2Wizard();
	const details = useOrderSheetDetails();
	const { resetWizard } = selection;
	const { prepareFor } = details;

	useEffect(() => {
		if (open) {
			prepareFor(mode === 'register', activeEmployeeId ?? null);
		} else {
			resetWizard();
		}
	}, [open, mode, activeEmployeeId, prepareFor, resetWizard]);

	const femalesByBatch = useMemo(() => indexLotFemales(allCaravans, owingTacto), [allCaravans, owingTacto]);
	const isLoading = isLoadingCaravans || isLoadingBatches || isLoadingTacto;

	// Tick the requested batch once, after its females are known, as a complete natural service.
	const initialApplied = useRef(false);
	const { toggleBatch, selectedBatches } = selection;
	useEffect(() => {
		if (!open) {
			initialApplied.current = false;
			return;
		}
		if (initialApplied.current || initialBatchId === null || mode !== 'issue' || isLoading) return;
		initialApplied.current = true;
		const batch = batches.find((b) => b.id === initialBatchId);
		if (!batch || selectedBatches.has(initialBatchId)) return;
		const apt = femalesByBatch.get(initialBatchId)?.apt ?? [];
		toggleBatch(initialBatchId, batch.name, apt.map((f) => f.id!), 'complete');
	}, [open, initialBatchId, mode, isLoading, batches, femalesByBatch, selectedBatches, toggleBatch]);

	if (!open) return null;

	return (
		<CreateServiceOrderFullScreenDialog
			open={open}
			mode={mode}
			selection={selection}
			details={details}
			batches={batches}
			allCaravans={allCaravans}
			femalesByBatch={femalesByBatch}
			owingTacto={owingTacto}
			isLoading={isLoading}
			onClose={onClose}
		/>
	);
};

export default CreateServiceOrderWizardDialog;
