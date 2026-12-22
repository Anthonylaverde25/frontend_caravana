import { Box, FormControlLabel, FormHelperText, Radio, RadioGroup, Typography } from '@mui/material';

interface BreedingReplacementQuestionProps {
	/** Heifers that pass and are not «Reposición». */
	count: number;
	/** All the ones that pass. */
	passing: number;
	value: boolean | null;
	onChange: (value: boolean) => void;
	error?: string;
}

/** Whether the heifers that pass without being «Reposición» stay as future mothers. */
export default function BreedingReplacementQuestion({
	count,
	passing,
	value,
	onChange,
	error
}: BreedingReplacementQuestionProps) {
	const one = count === 1;
	const who = count === passing ? (one ? 'No es' : 'No son') : `${count} de las ${passing} no ${one ? 'es' : 'son'}`;

	return (
		<Box sx={{ mt: 1.5 }}>
			<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
				{who} de Reposición. {one ? '¿Queda como futura madre?' : '¿Quedan como futuras madres?'}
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
						<Typography sx={{ fontSize: '0.875rem' }}>
							{one ? 'Sí, pasa a Reposición' : 'Sí, pasan a Reposición'}
						</Typography>
					}
				/>
				<FormControlLabel
					value="NO"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: '0.875rem' }}>
							{one ? 'No, sigue igual' : 'No, siguen igual'}
						</Typography>
					}
				/>
			</RadioGroup>
			{error && <FormHelperText error>{error}</FormHelperText>}
		</Box>
	);
}
