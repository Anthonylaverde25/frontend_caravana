import { useState } from 'react';
import { Box, ButtonBase, Collapse, Paper, Stack, Typography, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { LAND_USE_LABEL, LAND_USES } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { LOAD_LIMITS, OCCUPIED_LIMITS, RestStage } from '@/core/paddocks/domain/rules/paddockMapRules';
import { LEGEND_WIDTH } from '../mapCardSx';
import { LOAD_SCALE, OCCUPIED_SCALE, PaddockMapLayer, PEN_COLOR, REST_COLORS, USE_COLORS } from './paddockPaint';

const REST_LABELS: [RestStage, string][] = [
	['NEW', 'Recién pastoreado'],
	['RECOVERING', 'En recuperación'],
	['READY', 'Listo para entrar'],
	['PAST', 'Pasado']
];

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

function Swatches({ items }: { items: { label: string; color: string }[] }) {
	return (
		<Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}>
			{items.map(({ label, color }) => (
				<Box
					key={label}
					sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: '0.72rem', lineHeight: 1.3 }}
				>
					<Box
						sx={{
							width: 14,
							height: 14,
							flexShrink: 0,
							borderRadius: '4px',
							bgcolor: color,
							boxShadow: 'inset 0 0 0 1px rgba(15, 23, 42, 0.25)'
						}}
					/>
					{label}
				</Box>
			))}
		</Box>
	);
}

const range = ([, second]: readonly [number, number], from: string) => [
	from,
	`hasta ${number(second)}`,
	`más de ${number(second)}`
];

interface PaddockMapLegendProps {
	layer: PaddockMapLayer;
	folded?: boolean;
	/** The state shown knows the use of each paddock. */
	withUse?: boolean;
}

/** What each color means. Folded at first on a phone or in a small map (`folded`), where it would cover the field. */
export default function PaddockMapLegend({ layer, folded = false, withUse = false }: PaddockMapLegendProps) {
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
			<Collapse
				in={open}
				unmountOnExit
			>
				<Stack
					spacing={1.25}
					sx={{ px: 1.75, pb: 1.5 }}
				>
					{layer === 'use' && (
						<>
							<Swatches
								items={LAND_USES.map((use) => ({ label: LAND_USE_LABEL[use], color: USE_COLORS[use] }))}
							/>
							<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
								Sin relleno: corral o sin uso cargado.
							</Typography>
						</>
					)}
					{layer === 'occupancy' && (
						<>
							<ScaleRow
								title="Días ocupado"
								colors={OCCUPIED_SCALE}
								labels={range(OCCUPIED_LIMITS, `0 a ${OCCUPIED_LIMITS[0]}`)}
							/>
							<Swatches
								items={[
									...REST_LABELS.map(([stage, label]) => ({ label, color: REST_COLORS[stage] })),
									...(withUse ? [{ label: LAND_USE_LABEL.CROP, color: USE_COLORS.CROP }] : [])
								]}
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
					)}
					{layer === 'load' && (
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
