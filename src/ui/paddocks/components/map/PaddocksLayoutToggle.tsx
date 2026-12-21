import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type PaddocksLayout = 'list' | 'map';

interface PaddocksLayoutToggleProps {
	value: PaddocksLayout;
	onChange: (layout: PaddocksLayout) => void;
}

/** "Lista | Mapa" switch of the Paddocks screen. */
export default function PaddocksLayoutToggle({ value, onChange }: PaddocksLayoutToggleProps) {
	return (
		<ToggleButtonGroup
			exclusive
			size="small"
			value={value}
			onChange={(_, next: PaddocksLayout | null) => next && onChange(next)}
			aria-label="Ver potreros como lista o mapa"
			sx={{
				'& .MuiToggleButton-root': {
					px: 1.5,
					py: 0.4,
					gap: 0.75,
					fontSize: '0.8rem',
					fontWeight: 600,
					textTransform: 'none',
					borderColor: 'divider'
				}
			}}
		>
			<ToggleButton value="list">
				<FuseSvgIcon size={16}>heroicons-outline:queue-list</FuseSvgIcon>
				Lista
			</ToggleButton>
			<ToggleButton value="map">
				<FuseSvgIcon size={16}>heroicons-outline:map</FuseSvgIcon>
				Mapa
			</ToggleButton>
		</ToggleButtonGroup>
	);
}
