import { MenuItem, TextField } from '@mui/material';
import { ENVIRONMENT_LABEL, PADDOCK_ENVIRONMENTS } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import type { PaddockEnvironmentFilterValue } from './paddockTableModel';

interface PaddockEnvironmentFilterProps {
	value: PaddockEnvironmentFilterValue;
	onChange: (value: PaddockEnvironmentFilterValue) => void;
}

/** The paddocks that have a kind of land, or those nobody described yet. */
export default function PaddockEnvironmentFilter({ value, onChange }: PaddockEnvironmentFilterProps) {
	return (
		<TextField
			select
			size="small"
			value={value}
			onChange={(event) => onChange(event.target.value as PaddockEnvironmentFilterValue)}
			sx={{ minWidth: 200 }}
			slotProps={{ select: { SelectDisplayProps: { 'aria-label': 'Filtrar por ambiente' } } }}
		>
			<MenuItem value="ALL">Todos los ambientes</MenuItem>
			{PADDOCK_ENVIRONMENTS.map((code) => (
				<MenuItem
					key={code}
					value={code}
				>
					{ENVIRONMENT_LABEL[code]}
				</MenuItem>
			))}
			<MenuItem value="NONE">Sin ambiente cargado</MenuItem>
		</TextField>
	);
}
