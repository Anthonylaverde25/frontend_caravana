import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

/** The table is the default; the cards beside a detail panel stay while the team compares both designs. */
export type PaddocksLayout = 'table' | 'cards' | 'map';

interface PaddocksLayoutToggleProps {
	value: PaddocksLayout;
	onChange: (layout: PaddocksLayout) => void;
}

/** «Tabla | Tarjetas | Mapa» switch of the Paddocks screen. */
export default function PaddocksLayoutToggle({ value, onChange }: PaddocksLayoutToggleProps) {
	return (
		<ToggleButtonGroup
			exclusive
			size="small"
			value={value}
			onChange={(_, next: PaddocksLayout | null) => next && onChange(next)}
			aria-label="Ver potreros como tabla, tarjetas o mapa"
			sx={{
				'& .MuiToggleButton-root': {
					px: 1.5,
					py: 0.4,
					gap: 0.75,
					fontSize: 'support',
					fontWeight: 600,
					textTransform: 'none',
					borderColor: 'divider'
				}
			}}
		>
			<ToggleButton value="table">
				<FuseSvgIcon size={16}>heroicons-outline:table-cells</FuseSvgIcon>
				Tabla
			</ToggleButton>
			<ToggleButton value="cards">
				<FuseSvgIcon size={16}>heroicons-outline:queue-list</FuseSvgIcon>
				Tarjetas
			</ToggleButton>
			<ToggleButton value="map">
				<FuseSvgIcon size={16}>heroicons-outline:map</FuseSvgIcon>
				Mapa
			</ToggleButton>
		</ToggleButtonGroup>
	);
}
