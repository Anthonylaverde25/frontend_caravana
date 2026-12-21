import { Link } from '@mui/material';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { adoptableHa } from '@/core/paddocks/domain/rules/boundaryRules';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';

interface PaddockAreaHelperProps {
	paddock?: Paddock;
	/** Puts the measured hectares in the field; the producer still saves the form. */
	onUse: (areaHa: string) => void;
}

/** Under the hectares field: what it is for, or the hectares measured on the map with a shortcut. */
export default function PaddockAreaHelper({ paddock, onUse }: PaddockAreaHelperProps) {
	const adoptable = adoptableHa(paddock?.measuredAreaHa ?? null);

	if (!paddock?.measuredAreaHa) return <>Opcional. Con ella se calcula la carga.</>;

	return (
		<>
			Medidas en el mapa: {formatHa(paddock.measuredAreaHa)}.
			{adoptable && (
				<>
					{' '}
					<Link
						component="button"
						type="button"
						variant="caption"
						onClick={() => onUse(adoptable)}
						sx={{ verticalAlign: 'baseline' }}
					>
						Usarlas
					</Link>
				</>
			)}
		</>
	);
}
