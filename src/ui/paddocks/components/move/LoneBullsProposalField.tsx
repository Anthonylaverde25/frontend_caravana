import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import ServiceOrderCodeLink from '@/ui/gestation/components/service-order-drawer/ServiceOrderCodeLink';

interface LoneBullsProposalFieldProps {
	moves: PaddockMove[];
	/** null until answered: no answer is marked. */
	value: boolean | null;
	onChange: (startNew: boolean) => void;
}

/** The first move of the operation that enters where an ended service left its bulls alone. */
export const loneBullsMove = (moves: PaddockMove[]) => moves.find((m) => m.loneBulls) ?? null;

/**
 * A batch enters where an ended service left its bulls: it never joins that order. The window
 * proposes a new order with this batch and those bulls from the move date; «Sí» opens the service
 * form with them (its own controls), «No» leaves the warning of bulls with females.
 */
export default function LoneBullsProposalField({ moves, value, onChange }: LoneBullsProposalFieldProps) {
	const move = loneBullsMove(moves);

	if (!move?.loneBulls) return null;

	const lone = move.loneBulls;
	const tags = lone.bulls.map((b) => b.tag).join(', ');
	const paddock = move.to?.name ?? 'el potrero';

	return (
		<Stack sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}>
			<Typography sx={{ fontSize: '0.82rem' }}>
				{`En ${paddock} quedaron solos los toros ${tags} de `}
				<ServiceOrderCodeLink
					orderId={lone.orderId}
					code={lone.code}
				/>
				{`, cuyo servicio terminó el ${formatDate(lone.endedOn)}.`}
			</Typography>
			<Typography sx={{ fontSize: '0.85rem', fontWeight: 700, mt: 0.5 }}>
				{`¿Arrancás una orden de servicio nueva con ${move.batch.name} y esos toros desde el ${formatDate(move.date)}?`}
			</Typography>
			<RadioGroup
				value={value === null ? '' : String(value)}
				onChange={(e) => onChange(e.target.value === 'true')}
			>
				<FormControlLabel
					value="true"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: '0.82rem' }}>
							Sí: después de mover se abre «Iniciar servicio» con esos toros y esa fecha
						</Typography>
					}
				/>
				<FormControlLabel
					value="false"
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: '0.82rem' }}>
							No: queda el aviso de toros sin orden junto a hembras
						</Typography>
					}
				/>
			</RadioGroup>
		</Stack>
	);
}
