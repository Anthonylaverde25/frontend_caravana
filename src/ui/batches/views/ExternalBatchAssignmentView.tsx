import type { ReactNode } from 'react';
import { Alert, Box, CircularProgress, Stack } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import OwnBatchPickerDialog from '@/ui/batches/components/external/OwnBatchPickerDialog';
import ConfirmExternalAssignmentDialog from '../components/external/assignment/ConfirmExternalAssignmentDialog';
import ExternalFilterBar from '../components/external/assignment/ExternalFilterBar';
import ExternalFlatTable from '../components/external/assignment/ExternalFlatTable';
import ExternalSelectionBanner from '../components/external/assignment/ExternalSelectionBanner';
import ExternalSupplierCard from '../components/external/assignment/ExternalSupplierCard';
import NoExternalAnimals from '../components/external/assignment/NoExternalAnimals';
import { useExternalAnimals } from '../components/external/assignment/useExternalAnimals';
import { useExternalAssignment } from '../components/external/assignment/useExternalAssignment';

export interface ExternalBatchAssignmentViewProps {
	subHeader?: ReactNode;
}

/** Purchased animals still in their purchase batches, on their way to the own ones. */
export default function ExternalBatchAssignmentView({ subHeader }: ExternalBatchAssignmentViewProps = {}) {
	const animals = useExternalAnimals();
	const assignment = useExternalAssignment(animals.selectedIds, animals.clearSelection);
	const { step, error, success } = assignment;
	const count = animals.selectedIds.length;
	const marked = count === 1 ? '1 caravana' : `${count} caravanas`;

	const listing = () => {
		if (animals.isLoading)
			return (
				<Box sx={{ p: 6, display: 'flex', justifyContent: 'center' }}>
					<CircularProgress />
				</Box>
			);

		if (animals.viewMode === 'flat')
			return animals.rows.length === 0 ? (
				<NoExternalAnimals>No se encontraron caravanas externas con los filtros actuales.</NoExternalAnimals>
			) : (
				<ExternalFlatTable animals={animals} />
			);

		return animals.supplierGroups.length === 0 ? (
			<NoExternalAnimals>No se encontraron proveedores con caravanas elegibles.</NoExternalAnimals>
		) : (
			<Stack spacing={3}>
				{animals.supplierGroups.map((supplier) => (
					<ExternalSupplierCard
						key={supplier.providerId}
						supplier={supplier}
						animals={animals}
					/>
				))}
			</Stack>
		);
	};

	return (
		<ViewLayout
			title="Asignación de Hacienda Externa a Lotes Propios (Rodeo por regularizar)"
			subtitle="Visualiza y traslada las caravanas adquiridas desde sus lotes de procedencia hacia tus lotes operativos propios."
			subHeader={subHeader}
		>
			<Box sx={{ p: { xs: 2, md: 3 }, pb: { xs: 2, md: 3 } }}>
				{success && (
					<Alert
						severity="success"
						sx={{ mb: 3 }}
						onClose={assignment.dismissSuccess}
					>
						{success}
					</Alert>
				)}
				{error && step !== 'confirming' && (
					<Alert
						severity="error"
						sx={{ mb: 3 }}
						onClose={assignment.dismissError}
					>
						{error}
					</Alert>
				)}

				<ExternalFilterBar animals={animals} />

				{count > 0 && (
					<ExternalSelectionBanner
						count={count}
						busy={assignment.isPending}
						onTransfer={assignment.startPicking}
						onClear={animals.clearSelection}
					/>
				)}

				{listing()}

				<ConfirmExternalAssignmentDialog
					open={step === 'confirming'}
					target={assignment.target}
					animals={marked}
					error={error}
					busy={assignment.isPending}
					onCancel={assignment.cancelConfirm}
					onConfirm={assignment.confirm}
				/>

				<OwnBatchPickerDialog
					open={step === 'picking'}
					batches={animals.ownBatches}
					selectedId={assignment.target?.id ?? ''}
					subtitle={marked}
					onClose={() => assignment.leave('picking')}
					onPick={assignment.pick}
					onCreate={assignment.startCreating}
				/>

				<CreateBatchDialog
					open={step === 'creating'}
					onClose={() => assignment.leave('creating')}
					onSuccess={assignment.assignToCreated}
				/>
			</Box>
		</ViewLayout>
	);
}
