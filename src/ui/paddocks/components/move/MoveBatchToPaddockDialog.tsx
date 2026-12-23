import { useEffect, useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { CurrentPaddock } from '@/core/paddocks/domain/entities/Paddock';
import { PaddockMoveSource } from '@/core/paddocks/domain/repositories/IPaddockRepository';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import PaddockSelect, { NO_PADDOCK } from '../shared/PaddockSelect';
import BatchMoveQuestions from './BatchMoveQuestions';
import MovePreviewSummary from './MovePreviewSummary';
import { useBatchMove } from './useBatchMove';

interface MoveBatchToPaddockDialogProps {
	open: boolean;
	onClose: () => void;
	batch: { id: number; name: string; currentPaddock: CurrentPaddock | null };
	/** Preselected paddock and date (the last paddock of an empty batch that received animals). */
	initialPaddockId?: number | null;
	initialDate?: string;
	source?: PaddockMoveSource;
}

const TEXT_BUTTON = { fontWeight: 600, color: 'primary.main', textTransform: 'none' } as const;

/**
 * "Cambiar de potrero": paddock and date (today, editable backwards), then a review of only what
 * changes. The main button validates on click; the backend answers each field.
 */
export default function MoveBatchToPaddockDialog({
	open,
	onClose,
	batch,
	initialPaddockId = null,
	initialDate,
	source = 'MANUAL'
}: MoveBatchToPaddockDialogProps) {
	const [paddock, setPaddock] = useState('');
	const [date, setDate] = useState(todayIso());
	const move = useBatchMove({
		batch,
		paddockId: paddock === NO_PADDOCK || paddock === '' ? null : Number(paddock),
		date,
		source,
		enabled: open,
		onDone: onClose
	});
	const { preview, errors, setErrors } = move;

	useEffect(() => {
		if (!open) return;

		setPaddock(initialPaddockId ? String(initialPaddockId) : '');
		setDate(initialDate ?? todayIso());
		move.reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, initialPaddockId, initialDate]);

	const review = () => {
		if (paddock === '') setErrors({ paddock_id: 'Elegí a qué potrero va.' });
		else void move.review();
	};

	return (
		<>
			<CatalogDialogFrame
				open={open && !move.lone.following}
				title={`Cambiar de potrero · ${batch.name}`}
				onClose={onClose}
				onSubmit={preview ? move.confirm : review}
				submitLabel={preview ? 'Confirmar' : 'Revisar'}
				pending={move.pending || move.checking}
				error={move.domain}
				extraActions={
					preview && (
						<Button
							variant="text"
							onClick={move.change}
							sx={TEXT_BUTTON}
						>
							Cambiar
						</Button>
					)
				}
			>
				{preview ? (
					<Stack spacing={2}>
						<MovePreviewSummary moves={[preview]} />
						<BatchMoveQuestions move={move} />
					</Stack>
				) : (
					<Stack spacing={2}>
						<PaddockSelect
							value={paddock}
							onChange={(v) => {
								setPaddock(v);
								setErrors({});
							}}
							label="A qué potrero va"
							allowNone={batch.currentPaddock !== null}
							excludeId={batch.currentPaddock?.id ?? null}
							error={errors.paddock_id}
							helperText={
								batch.currentPaddock
									? `Hoy está en ${batch.currentPaddock.name}.`
									: 'Hoy no está en ningún potrero.'
							}
						/>
						<TextField
							type="date"
							label="Fecha"
							variant="filled"
							fullWidth
							value={date}
							onChange={(e) => {
								setDate(e.target.value);
								setErrors({});
							}}
							InputProps={{ sx: { bgcolor: 'action.hover' } }}
							inputProps={{ max: todayIso() }}
							InputLabelProps={{ shrink: true }}
							error={!!errors.date}
							helperText={errors.date ?? 'Si lo movieron otro día, cambiá la fecha.'}
						/>
					</Stack>
				)}
			</CatalogDialogFrame>
			{move.lone.dialog}
		</>
	);
}
