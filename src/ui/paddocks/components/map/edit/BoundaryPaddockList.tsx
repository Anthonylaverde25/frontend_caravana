import { Box, Button, List, ListItem, Typography } from '@mui/material';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { secondaryButtonSx } from './editButtonSx';

interface BoundaryPaddockListProps {
	/** Active paddocks only: an archived one keeps its outline but is not redrawn (DI2). */
	paddocks: Paddock[];
	drawnIds: ReadonlySet<number>;
	onChoose: (paddockId: number) => void;
}

/** Step 1: every paddock in view, whether it is drawn, and the button to draw or adjust it. */
export default function BoundaryPaddockList({ paddocks, drawnIds, onChoose }: BoundaryPaddockListProps) {
	if (paddocks.length === 0) {
		return (
			<Typography
				variant="body2"
				color="text.secondary"
			>
				No hay potreros activos. Se dan de alta en Configuración → Potreros.
			</Typography>
		);
	}

	return (
		<Box>
			<Typography
				variant="body2"
				sx={{ mb: 0.5 }}
			>
				Elegí qué potrero vas a dibujar. Si ya está dibujado, también podés tocarlo en el mapa.
			</Typography>
			<List
				dense
				disablePadding
			>
				{paddocks.map((p) => {
					const drawn = drawnIds.has(p.id);

					return (
						<ListItem
							key={p.id}
							disableGutters
							divider
							secondaryAction={
								<Button
									size="small"
									onClick={() => onChoose(p.id)}
									sx={{ ...secondaryButtonSx, minWidth: 0 }}
								>
									{drawn ? 'Editar' : 'Dibujar'}
								</Button>
							}
							sx={{ pr: 9 }}
						>
							<Box sx={{ minWidth: 0 }}>
								<Typography
									variant="body2"
									noWrap
									sx={{ fontWeight: 600 }}
								>
									{p.name}
								</Typography>
								<Typography
									variant="caption"
									color={drawn ? 'success.main' : 'text.secondary'}
								>
									{drawn ? 'Dibujado' : 'Sin dibujo'}
									{formatHa(p.areaHa) ? ` · ${formatHa(p.areaHa)} declaradas` : ''}
								</Typography>
							</Box>
						</ListItem>
					);
				})}
			</List>
		</Box>
	);
}
