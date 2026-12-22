import { useState } from 'react';
import { Box, ButtonBase, Collapse, Paper, Stack, Typography, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { LOAD_LIMITS, OCCUPIED_LIMITS } from '@/core/paddocks/domain/rules/paddockMapRules';
import { LEGEND_WIDTH } from '../mapCardSx';
import { LOAD_SCALE, OCCUPIED_SCALE, PaddockMapLayer, PEN_COLOR, REST_SCALE } from './paddockPaint';

const number = (value: number) => value.toLocaleString('es-AR');

function ScaleRow({ title, colors, labels }: { title: string; colors: Record<0 | 1 | 2, string>; labels: string[] }) {
	return (
		<Box>
			<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}>{title}</Typography>
			<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', columnGap: '2px' }}>
				{([0, 1, 2] as const).map((step) => (
					<Box key={step}>
						<Box sx={{ height: 8, bgcolor: colors[step] }} />
						<Typography sx={{ fontSize: '0.69rem', color: 'text.secondary', mt: 0.25, lineHeight: 1.3 }}>
							{labels[step]}
						</Typography>
					</Box>
				))}
			</Box>
		</Box>
	);
}

const range = ([, second]: readonly [number, number], from: string) => [
	from,
	`hasta ${number(second)}`,
	`más de ${number(second)}`
];

/** What each color means. Folded at first on a phone or in a small map (`folded`), where it would cover the field. */
export default function PaddockMapLegend({ layer, folded = false }: { layer: PaddockMapLayer; folded?: boolean }) {
	const isPhone = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
	const [toggled, setToggled] = useState<boolean | null>(null);
	const open = toggled ?? !(isPhone || folded);

	return (
		<Paper
			elevation={1}
			// Above the map's scale bar and its credits, which hold the bottom edge.
			sx={{
				position: 'absolute',
				left: 12,
				bottom: 56,
				zIndex: 1,
				width: open ? LEGEND_WIDTH : 'auto',
				borderRadius: '8px'
			}}
		>
			<ButtonBase
				onClick={() => setToggled(!open)}
				aria-expanded={open}
				sx={{ width: '100%', px: 1.75, py: 1, justifyContent: 'space-between', gap: 1, borderRadius: '8px' }}
			>
				<Typography sx={{ fontSize: '0.8rem', fontWeight: 600 }}>Referencias</Typography>
				<FuseSvgIcon size={14}>
					{open ? 'heroicons-outline:chevron-down' : 'heroicons-outline:chevron-up'}
				</FuseSvgIcon>
			</ButtonBase>
			<Collapse in={open}>
				<Stack
					spacing={1.25}
					sx={{ px: 1.75, pb: 1.5 }}
				>
					{layer === 'occupancy' ? (
						<>
							<ScaleRow
								title="Días ocupado"
								colors={OCCUPIED_SCALE}
								labels={range(OCCUPIED_LIMITS, `0 a ${OCCUPIED_LIMITS[0]}`)}
							/>
							<ScaleRow
								title="Descanso sobre su objetivo"
								colors={REST_SCALE}
								labels={['hasta 50 %', 'más de 50 %', 'cumplido']}
							/>
							<Stack
								direction="row"
								alignItems="center"
								spacing={1}
							>
								<Box sx={{ width: 18, height: 10, border: '2px solid #64748B', bgcolor: PEN_COLOR }} />
								<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
									Corral, sin escala de días
								</Typography>
							</Stack>
						</>
					) : (
						<>
							<ScaleRow
								title="Cabezas por hectárea"
								colors={LOAD_SCALE}
								labels={range(LOAD_LIMITS, `hasta ${number(LOAD_LIMITS[0])}`)}
							/>
							<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
								Sin relleno: vacío, corral o sin superficie declarada.
							</Typography>
						</>
					)}
				</Stack>
			</Collapse>
		</Paper>
	);
}
