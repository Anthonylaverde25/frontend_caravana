import { Paper, Typography } from '@mui/material';

/** Nothing to list with these filters. */
export function NoExternalAnimals({ children }: { children: string }) {
	return (
		<Paper sx={{ p: 5, textAlign: 'center', border: 1, borderColor: 'divider', borderRadius: 2 }}>
			<Typography
				variant="h6"
				color="text.secondary"
				gutterBottom
			>
				{children}
			</Typography>
			<Typography
				variant="body2"
				color="text.secondary"
			>
				Verifique que los lotes de compra tengan animales asignados.
			</Typography>
		</Paper>
	);
}

export default NoExternalAnimals;
