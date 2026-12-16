import { Alert, FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { NewBatchPaddock } from './newBatchPaddock';

interface NewBatchPaddockSectionProps {
	paddock: NewBatchPaddock;
	/** The service the batch joins when two share the paddock; null until the user picks one. */
	joinOrderId: number | null;
	onJoinOrderChange: (orderId: number) => void;
	showError: boolean;
}

/**
 * What it means to create a batch where bulls are loose: it enters their service. With two services
 * in the paddock (a juntada) only the user knows which one.
 */
export default function NewBatchPaddockSection({
	paddock,
	joinOrderId,
	onJoinOrderChange,
	showError
}: NewBatchPaddockSectionProps) {
	const { service } = paddock;

	if (!service) return null;

	if (service.together.length === 0) {
		return (
			<Alert
				severity="warning"
				sx={{ fontSize: '0.8rem', py: 0.5 }}
			>
				{`En ${paddock.name} están los toros de ${service.code}. El lote se suma a ese servicio: las hembras que entren quedan con esos toros.`}
			</Alert>
		);
	}

	const options = [service, ...service.together];

	return (
		<Stack sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
				{`En ${paddock.name} están los toros de ${options.map((o) => o.code).join(' y ')}: ¿a qué servicio se suma el lote?`}
			</Typography>
			<RadioGroup
				row
				value={joinOrderId === null ? '' : String(joinOrderId)}
				onChange={(e) => onJoinOrderChange(Number(e.target.value))}
			>
				{options.map((o) => (
					<FormControlLabel
						key={o.orderId}
						value={String(o.orderId)}
						control={<Radio size="small" />}
						label={<Typography sx={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{o.code}</Typography>}
					/>
				))}
			</RadioGroup>
			<Typography sx={{ fontSize: '0.78rem', color: showError ? 'error.main' : 'text.secondary' }}>
				{showError
					? 'Elegí a qué servicio se suma el lote.'
					: 'Las hembras que entren al lote quedan en ese servicio.'}
			</Typography>
		</Stack>
	);
}
