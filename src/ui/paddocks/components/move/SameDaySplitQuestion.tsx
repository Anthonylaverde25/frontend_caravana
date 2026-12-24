import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';

/** Whether the move splits up a juntada that began this same day: then it asks, with no answer marked. */
export function sameDaySplitAsked(moves: PaddockMove[], bullsGo: boolean): boolean {
	return bullsGo && moves.some((m) => m.service?.separation.some((s) => s.sameDay));
}

interface SameDaySplitQuestionProps {
	codes: string[];
	date: string;
	value: boolean | null;
	onChange: (together: boolean) => void;
}

const dayText = (iso: string) => (iso === todayIso() ? `hoy, ${iso.split('-').reverse().join('/')}` : `el mismo día, ${iso.split('-').reverse().join('/')}`);

/**
 * A juntada that splits up the day it began: were they together at all? Some hours are enough for a
 * bull of the other order to be a possible sire; a loading mistake leaves the juntada out.
 */
export default function SameDaySplitQuestion({ codes, date, value, onChange }: SameDaySplitQuestionProps) {
	return (
		<Stack sx={{ mt: 0.5 }}>
			<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>
				{`${codes.join(' y ')} se juntaron y se separan ${dayText(date)}. ¿Llegaron a estar juntos?`}
			</Typography>
			<RadioGroup
				value={value === null ? '' : String(value)}
				onChange={(e) => onChange(e.target.value === 'true')}
			>
				<FormControlLabel
					value="true"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: 'support' }}>
							Sí, estuvieron juntos unas horas: los toros de las dos órdenes cuentan como posibles padres ese día
						</Typography>
					}
				/>
				<FormControlLabel
					value="false"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: 'support' }}>
							No, fue un error de carga: la juntada no cuenta para los posibles padres
						</Typography>
					}
				/>
			</RadioGroup>
		</Stack>
	);
}
