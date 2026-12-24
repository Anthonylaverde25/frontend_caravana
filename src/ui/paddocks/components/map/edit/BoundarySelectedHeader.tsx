import { Box, Button, Typography } from '@mui/material';
import { secondaryButtonSx } from './editButtonSx';

interface BoundarySelectedHeaderProps {
	name: string;
	onChange: () => void;
}

/** The paddock being drawn, with the way back to the list. */
export default function BoundarySelectedHeader({ name, onChange }: BoundarySelectedHeaderProps) {
	return (
		<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
			<Typography
				noWrap
				sx={{ fontWeight: 600, fontSize: 'section' }}
			>
				{name}
			</Typography>
			<Button
				size="small"
				onClick={onChange}
				sx={{ ...secondaryButtonSx, flexShrink: 0, minWidth: 0 }}
			>
				Cambiar potrero
			</Button>
		</Box>
	);
}
