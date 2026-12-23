import { useEffect, useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { destinationNotice, restProgressLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel, daysSince, todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import BatchMoveQuestions from '../../move/BatchMoveQuestions';
import { useBatchMove } from '../../move/useBatchMove';
import MapPanelHeader from '../view/MapPanelHeader';
import MapPanelRow from '../view/MapPanelRow';
import type { MovableBatch } from './usePaddocksMapMove';

interface MapMoveConfirmProps {
	batch: MovableBatch;
	/** Null when the batch is in no paddock today. */
	from: PaddockOccupancy | null;
	to: PaddockOccupancy;
	onAnother: () => void;
	onCancel: () => void;
	onDone: () => void;
}

const buttonSx = {
	minHeight: 44,
	borderRadius: '8px',
	textTransform: 'none',
	fontWeight: 600,
	boxShadow: 'none'
} as const;

function stateLabel(paddock: PaddockOccupancy): string {
	if (!paddock.isOccupied) return paddock.kind === 'PEN' ? 'Corral vacío' : restProgressLabel(paddock);

	const days = paddock.daysOccupied ?? 0;

	return days === 0 ? 'Ocupado desde hoy' : `Ocupado hace ${daysLabel(days)}`;
}

/** The move as the map shows it, beside it: from, to, the day, and the same questions as «Cambiar de potrero». */
export default function MapMoveConfirm({ batch, from, to, onAnother, onCancel, onDone }: MapMoveConfirmProps) {
	const [date, setDate] = useState(todayIso());
	const move = useBatchMove({ batch, paddockId: to.id, date, onDone });
	const notice = destinationNotice(to, date ? daysSince(date) : 0);
	const warnings = (move.preview?.warnings ?? []).filter((warning) => warning !== notice.message);
	const busy = move.pending || move.checking;

	// Read again for each destination and day: what it asks depends on both.
	useEffect(() => {
		move.reset();

		if (date) void move.review();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [to.id, date]);

	const confirm = () => {
		if (!date) move.setErrors({ date: 'Elegí qué día se movió.' });
		else void (move.preview ? move.confirm() : move.review());
	};

	return (
		<>
			<MapPanelHeader
				title={`Mover ${batch.name}`}
				detail={`${batch.heads.toLocaleString('es-AR')} ${batch.heads === 1 ? 'cabeza' : 'cabezas'}`}
				closeLabel="Cancelar el movimiento"
				onClose={onCancel}
				divider
			/>
			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 2.5, pb: 2 }}>
				<MapPanelRow
					label="Sale de"
					value={from?.name ?? 'Sin potrero'}
					detail={from ? stateLabel(from) : undefined}
				/>
				<MapPanelRow
					label="Entra a"
					value={to.name}
					detail={stateLabel(to)}
				/>
				<Box
					sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 1.25 }}
				>
					<Typography
						component="label"
						htmlFor="map-move-date"
						sx={{ fontSize: '0.82rem', color: 'text.secondary' }}
					>
						¿Qué día?
					</Typography>
					<TextField
						id="map-move-date"
						type="date"
						size="small"
						variant="filled"
						hiddenLabel
						value={date}
						onChange={(event) => setDate(event.target.value)}
						error={!!move.errors.date}
						helperText={move.errors.date}
						slotProps={{ htmlInput: { max: todayIso() }, input: { sx: { bgcolor: 'action.hover' } } }}
					/>
				</Box>
				<Stack spacing={1.5}>
					<Typography
						role="status"
						sx={{
							px: 1.5,
							py: 1.25,
							borderRadius: '8px',
							fontSize: '0.84rem',
							fontWeight: 500,
							bgcolor: notice.alert ? '#FFEDD5' : '#D1FAE5',
							color: notice.alert ? '#9A3412' : '#065F46'
						}}
					>
						{notice.message}
					</Typography>
					{warnings.map((warning) => (
						<Alert
							key={warning}
							severity="warning"
							sx={{ fontSize: '0.8rem', py: 0.5 }}
						>
							{warning}
						</Alert>
					))}
					<BatchMoveQuestions move={move} />
					{(move.domain ?? move.errors.paddock_id) && (
						<Alert
							severity="error"
							sx={{ fontSize: '0.8rem', py: 0.5 }}
						>
							{move.domain ?? move.errors.paddock_id}
						</Alert>
					)}
				</Stack>
			</Box>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					gap: 1,
					px: 2.5,
					py: 1.5,
					borderTop: 1,
					borderColor: 'divider'
				}}
			>
				<Button
					variant={notice.alert ? 'outlined' : 'text'}
					color="inherit"
					onClick={notice.alert ? confirm : onCancel}
					disabled={notice.alert && busy}
					sx={{ ...buttonSx, flex: notice.alert ? '1 1 120px' : '0 0 auto', borderColor: 'divider' }}
				>
					{notice.alert ? 'Mover igual' : 'Cancelar'}
				</Button>
				<Button
					variant="contained"
					onClick={notice.alert ? onAnother : confirm}
					disabled={!notice.alert && busy}
					sx={{ ...buttonSx, flex: '1 1 170px', bgcolor: 'primary.main' }}
				>
					{notice.alert ? 'Elegir otro potrero' : 'Confirmar'}
				</Button>
			</Box>
			{move.lone.dialog}
		</>
	);
}
