import { Alert, Box, FormControlLabel, FormHelperText, MenuItem, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import type { FemalesAfterService } from '@/features/gestation/hooks/useServiceOrderJuntada';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
import type { JuntadaFemalesChoice } from './useJuntadaFemalesChoice';

interface JuntadaFemalesSectionProps {
	state: JuntadaFemalesChoice;
	showErrors: boolean;
	disabled?: boolean;
}

/**
 * The order shares its paddock with another order's bulls: its females either leave the paddock with
 * the withdrawal or stay with those bulls, who then remain possible sires until they part.
 */
export default function JuntadaFemalesSection({ state, showErrors, disabled }: JuntadaFemalesSectionProps) {
	const { data: paddocks = [] } = usePaddocks(true);
	const { juntada } = state;
	if (!state.required || !juntada) return null;

	const paddockName = juntada.paddock?.name ?? 'el potrero';
	const batchNames = juntada.batches.map((b) => b.name).join(', ');
	const others = juntada.sides
		.map((side) => {
			const tags = side.other_bulls.map((b) => b.tag).join(', ');
			return tags ? `${tags} de ${side.code}` : `los toros de ${side.code}`;
		})
		.join(' y ');
	const targets = paddocks.filter((p) => p.id !== juntada.paddock?.id);

	return (
		<Box>
			<Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', mb: 0.8, display: 'block' }}>
				Las vacas en {paddockName}
			</Typography>
			<Alert severity="warning" sx={{ fontSize: '0.8rem', py: 0.5, mb: 1 }}>
				{batchNames} comparten {paddockName} con {others}. Si se quedan, esos toros las siguen sirviendo.
			</Alert>
			<RadioGroup value={state.choice ?? ''} onChange={(e) => state.setChoice(e.target.value as FemalesAfterService)}>
				<FormControlLabel
					value="MOVE_OUT"
					disabled={disabled}
					control={<Radio size="small" />}
					label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Las saco del potrero ese día</Typography>}
				/>
				{state.choice === 'MOVE_OUT' && (
					<TextField
						select
						fullWidth
						size="small"
						variant="filled"
						label="Potrero al que van"
						value={state.paddockId}
						onChange={(e) => state.setPaddockId(Number(e.target.value))}
						error={showErrors && state.missingPaddock}
						helperText={showErrors && state.missingPaddock ? 'Elegí a qué potrero van.' : 'Su servicio termina con el retiro.'}
						disabled={disabled}
						sx={{ ml: 3.5, mb: 1, width: 'calc(100% - 28px)', '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
					>
						{targets.map((p) => (
							<MenuItem key={p.id} value={p.id}>
								{p.name}
							</MenuItem>
						))}
					</TextField>
				)}
				{state.choice === 'MOVE_OUT' && state.reading && (
					<Box sx={{ ml: 3.5, mb: 1 }}>
						<Typography variant="body2" sx={{ mb: 1 }}>
							{`En ${state.reading.paddock.name ?? 'ese potrero'} están los toros de ${state.reading.order.code}. ¿Qué hacemos?`}
						</Typography>
						<VerificationQuestions reading={state.reading} placePaddockId={state.reading.paddock.id} decisions={state.decisions} disabled={disabled} />
					</Box>
				)}
				<FormControlLabel
					value="STAY_WITH_BULLS"
					disabled={disabled}
					control={<Radio size="small" />}
					label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Se quedan con {others}</Typography>}
				/>
				{state.choice === 'STAY_WITH_BULLS' && (
					<FormHelperText sx={{ ml: 3.5, mt: -0.5 }}>
						Quedan como padres posibles hasta que salgan del potrero; queda una novedad en las dos órdenes.
					</FormHelperText>
				)}
			</RadioGroup>
			{showErrors && state.missingChoice && <FormHelperText error>Decí qué pasa con las vacas.</FormHelperText>}
		</Box>
	);
}
