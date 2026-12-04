import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Dialog, DialogContent, IconButton, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useRecordLateWeaningWeights } from '@/features/weaning-orders/hooks/usePendingWeaningWeights';
import type { PendingWeaningWeight } from '@/features/weaning-orders/types';
import LateWeaningWeightsGrid from './LateWeaningWeightsGrid';

interface LateWeaningWeightsDialogProps {
	open: boolean;
	calves: PendingWeaningWeight[];
	/** Days after the weaning a weight still counts as the weaning weight. */
	days: number;
	onClose: () => void;
}

const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * "Cargar pesos de destete": the calves weaned without being weighed, weighed later. Only the
 * calves with a weight are sent; the rest stay pending. The server checks the day against each
 * calf's window and answers with the calf it refused.
 */
export const LateWeaningWeightsDialog: React.FC<LateWeaningWeightsDialogProps> = ({ open, calves, days, onClose }) => {
	const record = useRecordLateWeaningWeights();
	const [date, setDate] = useState(today());
	const [weights, setWeights] = useState<Record<number, string>>({});
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (open) {
			setDate(today());
			setWeights({});
			setError(null);
		}
	}, [open]);

	const filled = calves
		.map((c) => ({ calf: c, raw: (weights[c.caravan_id] ?? '').trim().replace(',', '.') }))
		.filter((entry) => entry.raw !== '');
	const invalid = filled.find((entry) => !(Number(entry.raw) > 0));

	const handleSave = () => {
		setError(null);

		if (filled.length === 0) {
			setError('Cargá el peso de al menos un ternero.');
			return;
		}

		if (invalid) {
			setError(`El peso de ${invalid.calf.identification} tiene que ser un número mayor a cero.`);
			return;
		}

		record.mutate(
			{
				weighing_date: date,
				weights: filled.map((entry) => ({ caravan_id: entry.calf.caravan_id, weight: Number(entry.raw) }))
			},
			{
				onSuccess: onClose,
				onError: (e) =>
					setError(
						(e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
							'No se pudieron guardar los pesos.'
					)
			}
		);
	};

	// A refusal names the calf: its weight cell carries the ring.
	const errorOf = (caravanId: number) => {
		const calf = calves.find((c) => c.caravan_id === caravanId);
		return error && calf && error.includes(calf.identification) ? error : undefined;
	};

	return (
		<Dialog
			open={open}
			onClose={record.isPending ? undefined : onClose}
			fullWidth
			maxWidth="md"
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography
					variant="h6"
					sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
				>
					Cargar pesos de destete
				</Typography>
				<IconButton
					size="small"
					onClick={onClose}
					disabled={record.isPending}
					sx={{ color: 'primary.main' }}
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
				<Alert
					severity="info"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					Se destetaron sin pesar. Hasta {days} días después del destete su peso cuenta como peso de destete;
					los que dejes en blanco siguen pendientes.
				</Alert>
				<TextField
					label="Fecha de la pesada"
					type="date"
					variant="filled"
					value={date}
					onChange={(e) => setDate(e.target.value)}
					inputProps={{ max: today() }}
					InputLabelProps={{ shrink: true }}
					InputProps={{ disableUnderline: true, sx: { borderRadius: '6px', bgcolor: 'action.hover' } }}
					sx={{ maxWidth: 260 }}
				/>
				<LateWeaningWeightsGrid
					calves={calves}
					weights={weights}
					onChange={(id, value) => setWeights((prev) => ({ ...prev, [id]: value }))}
					errorOf={errorOf}
				/>
				{error && (
					<Alert
						severity="error"
						sx={{ fontSize: '0.8rem', py: 0.5 }}
					>
						{error}
					</Alert>
				)}
			</DialogContent>

			<Box
				sx={{
					p: 2,
					px: 3,
					bgcolor: 'background.default',
					borderTop: 1,
					borderColor: 'divider',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Button
					variant="text"
					onClick={onClose}
					disabled={record.isPending}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={handleSave}
					disabled={record.isPending}
					sx={{
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						px: 3.5,
						fontWeight: 700,
						borderRadius: '6px',
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					{record.isPending ? 'Guardando…' : `Guardar pesos${filled.length > 0 ? ` (${filled.length})` : ''}`}
				</Button>
			</Box>
		</Dialog>
	);
};

export default LateWeaningWeightsDialog;
