import { Box, FormControlLabel, FormHelperText, Radio, RadioGroup, Typography } from '@mui/material';

interface BreedingReplacementQuestionProps {
	/** The ones that pass without being for breeding: heifers that are not «Reposición» and cull cows. */
	count: number;
	/** How many of them are cull cows: they stay as Rodeo General. */
	cows?: number;
	/** All the ones that pass. */
	passing: number;
	value: boolean | null;
	onChange: (value: boolean) => void;
	error?: string;
}

/** Whether the ones that pass without being for breeding stay as mothers: heifers as replacement, cows as cows. */
export default function BreedingReplacementQuestion({
	count,
	cows = 0,
	passing,
	value,
	onChange,
	error
}: BreedingReplacementQuestionProps) {
	const one = count === 1;
	const heifers = count - cows;
	const whole = count === passing;
	const some = `${count} de las ${passing}`;
	let who = whole
		? one
			? 'No es de Reposición'
			: 'No son de Reposición'
		: `${some} no ${one ? 'es' : 'son'} de Reposición`;
	let becomes = 'a Reposición';

	if (cows > 0 && heifers === 0) {
		who = whole
			? one
				? 'Es vaca de descarte'
				: 'Son vacas de descarte'
			: `${some} ${one ? 'es vaca' : 'son vacas'} de descarte`;
		becomes = 'a Rodeo General';
	} else if (cows > 0) {
		who = `${heifers} no ${heifers === 1 ? 'es' : 'son'} de Reposición y ${cows} ${cows === 1 ? 'es vaca' : 'son vacas'} de descarte`;
		becomes = 'a Reposición las vaquillonas y a Rodeo General las vacas';
	}

	return (
		<Box sx={{ mt: 1.5 }}>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
				{who}.{' '}
				{one
					? cows > 0
						? '¿Queda como madre?'
						: '¿Queda como futura madre?'
					: cows > 0
						? '¿Quedan como madres?'
						: '¿Quedan como futuras madres?'}
			</Typography>
			<RadioGroup
				row
				value={value === null ? '' : value ? 'YES' : 'NO'}
				onChange={(e) => onChange(e.target.value === 'YES')}
			>
				<FormControlLabel
					value="YES"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: 'data' }}>
							{one ? `Sí, pasa ${becomes}` : `Sí, pasan ${becomes}`}
						</Typography>
					}
				/>
				<FormControlLabel
					value="NO"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: 'data' }}>
							{one ? 'No, sigue igual' : 'No, siguen igual'}
						</Typography>
					}
				/>
			</RadioGroup>
			{error && <FormHelperText error>{error}</FormHelperText>}
		</Box>
	);
}
