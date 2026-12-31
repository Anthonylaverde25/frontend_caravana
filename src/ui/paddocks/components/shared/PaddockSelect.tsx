import { MenuItem, TextField } from '@mui/material';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { bullsInPaddockLabel } from '@/core/paddocks/domain/rules/paddockBullsRules';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';

export const NO_PADDOCK = 'none';

interface PaddockSelectProps {
	/** A paddock id, NO_PADDOCK, or '' for nothing chosen yet. */
	value: string;
	onChange: (value: string) => void;
	label?: string;
	error?: string;
	helperText?: string;
	/** Offers "Sin potrero" (take the batch out of every paddock). */
	allowNone?: boolean;
	/** A paddock left out of the list (the one the batch is already in). */
	excludeId?: number | null;
}

/** The active paddocks and pens, each with the bulls it has today: a paddock is always chosen, never typed. */
export default function PaddockSelect({ value, onChange, label = 'Potrero', error, helperText, allowNone = false, excludeId = null }: PaddockSelectProps) {
	const { data: paddocks = [] } = usePaddocks(true);
	const { data: today } = usePaddockOccupancy();
	const options = paddocks.filter((p) => p.id !== excludeId);
	const bullsIn = (id: number) => {
		const paddock = today?.paddocks.find((p) => p.id === id);
		const label = paddock ? bullsInPaddockLabel(paddock) : null;

		return label ? ` · ${label}` : '';
	};

	return (
		<TextField select label={label} variant="filled" fullWidth value={value} onChange={(e) => onChange(e.target.value)}
			InputProps={{ sx: { bgcolor: 'action.hover' } }} error={!!error} helperText={error ?? helperText}>
			{options.map((p) => (
				<MenuItem key={p.id} value={String(p.id)}>
					{p.name}
					{p.kind === 'PEN' ? ' · corral' : ''}
					{p.areaHa ? ` · ${formatHa(p.areaHa)}` : ''}
					{bullsIn(p.id)}
				</MenuItem>
			))}
			{allowNone && <MenuItem value={NO_PADDOCK}>Sin potrero (su propio espacio)</MenuItem>}
			{options.length === 0 && !allowNone && (
				<MenuItem value="" disabled>
					No hay potreros activos: cargalos en Configuración → Potreros.
				</MenuItem>
			)}
		</TextField>
	);
}
