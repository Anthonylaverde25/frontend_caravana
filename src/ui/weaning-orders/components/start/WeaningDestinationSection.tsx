import React from 'react';
import { Alert, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import type { WeaningDestinationMode } from '@/features/weaning-orders/types';
import type { DestinationDraft, WeaningFormMode } from '../../hooks/useWeaningOrderForm';
import { filledInputProps, sectionTitleSx } from '../form/formStyles';
import WeaningBatchSelectField, { type WeaningBatchFit, type WeaningBatchOption } from './WeaningBatchSelectField';

interface WeaningDestinationSectionProps {
	mode: WeaningFormMode;
	destinationMode: WeaningDestinationMode;
	onDestinationModeChange: (mode: WeaningDestinationMode) => void;
	lotsAtChute: boolean;
	onLotsAtChuteChange: (atChute: boolean) => void;
	weaningBatches: WeaningBatchOption[];
	isLoadingBatches: boolean;
	batchIds: number[];
	onBatchIdsChange: (ids: number[]) => void;
	pendingNew: DestinationDraft[];
	onRemovePendingNew: (key: string) => void;
	/** How each destination fits the picked calves, all of them to one batch or each to its own. */
	fitOf: (batchId: number, single: boolean) => WeaningBatchFit;
}

/**
 * "1. Destino" section of the weaning start dialog: destination mode, chute-decided option,
 * batch selector(s), and any legacy pending-new batches carried by an existing draft.
 */
export const WeaningDestinationSection: React.FC<WeaningDestinationSectionProps> = ({
	mode,
	destinationMode,
	onDestinationModeChange,
	lotsAtChute,
	onLotsAtChuteChange,
	weaningBatches,
	isLoadingBatches,
	batchIds,
	onBatchIdsChange,
	pendingNew,
	onRemovePendingNew,
	fitOf
}) => {
	const single = destinationMode === 'single';
	const atChute = !single && lotsAtChute && mode === 'order';

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>1. Destino</Typography>
			<Stack
				spacing={1.5}
				sx={{ mt: 1.5 }}
			>
				<TextField
					select
					fullWidth
					variant="filled"
					label="Modalidad de destino"
					value={destinationMode}
					onChange={(e) => {
						const next = e.target.value as WeaningDestinationMode;
						onDestinationModeChange(next);
						if (next === 'single') onBatchIdsChange(batchIds.slice(0, 1));
					}}
					InputProps={filledInputProps}
					helperText={
						single
							? 'Todas las crías van al mismo destino.'
							: 'Cada cría va a su propio lote de destete.'
					}
				>
					<MenuItem value="single">Todas las crías al mismo lote</MenuItem>
					<MenuItem value="per_animal">Un lote por cría (reparto individual)</MenuItem>
				</TextField>

				{!single && mode === 'order' && (
					<TextField
						select
						fullWidth
						variant="filled"
						label="Lote de cada cría"
						value={lotsAtChute ? 'AT_CHUTE' : 'DECLARED'}
						onChange={(e) => onLotsAtChuteChange(e.target.value === 'AT_CHUTE')}
						InputProps={filledInputProps}
						helperText={
							lotsAtChute
								? 'La planilla DEST-01 saldrá con la columna de lote en blanco para anotar en la manga.'
								: 'Elegí los lotes; el de cada cría se asigna en la grilla de crías.'
						}
					>
						<MenuItem value="DECLARED">Se declara ahora (elegir lotes)</MenuItem>
						<MenuItem value="AT_CHUTE">En la manga (se escribe en la planilla)</MenuItem>
					</TextField>
				)}

				{single ? (
					<WeaningBatchSelectField
						batches={weaningBatches}
						isLoading={isLoadingBatches}
						fitOf={(id) => fitOf(id, true)}
						value={batchIds[0] ?? null}
						onChange={(id) => onBatchIdsChange(id == null ? [] : [id])}
					/>
				) : (
					!atChute && (
						<WeaningBatchSelectField
							multiple
							batches={weaningBatches}
							isLoading={isLoadingBatches}
							fitOf={(id) => fitOf(id, false)}
							value={batchIds}
							onChange={onBatchIdsChange}
						/>
					)
				)}

				{!atChute &&
					pendingNew.map((d) => (
						<Alert
							key={d.key}
							severity="info"
							sx={{ borderRadius: '6px' }}
							action={
								<Button
									size="small"
									color="inherit"
									onClick={() => onRemovePendingNew(d.key)}
								>
									Quitar
								</Button>
							}
						>
							Lote a crear al destetar: <strong>{d.name}</strong>
						</Alert>
					))}
			</Stack>
		</Paper>
	);
};

export default WeaningDestinationSection;
