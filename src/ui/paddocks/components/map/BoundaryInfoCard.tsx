import { Box, Chip, IconButton, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { isAreaMismatch, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { mapCardSx } from './mapCardSx';

interface BoundaryInfoCardProps {
	paddock: Paddock | null;
	boundary: PaddockBoundary | null;
	drawnCount: number;
	paddockCount: number;
	/** Outlines of archived paddocks, shown in grey (MP9). */
	archivedCount: number;
	canEdit: boolean;
	onClose: () => void;
}

function Figure({ label, value, flagged = false }: { label: string; value: string; flagged?: boolean }) {
	return (
		<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
			<Typography
				variant="body2"
				color="text.secondary"
			>
				{label}
			</Typography>
			<Typography
				variant="body2"
				sx={{ fontWeight: 600, color: flagged ? 'warning.main' : 'text.primary' }}
			>
				{value}
			</Typography>
		</Box>
	);
}

/** View mode: the chosen paddock's hectares, or how much of the field is drawn. */
export default function BoundaryInfoCard({
	paddock,
	boundary,
	drawnCount,
	paddockCount,
	archivedCount,
	canEdit,
	onClose
}: BoundaryInfoCardProps) {
	if (!paddock || !boundary) {
		const invite = canEdit ? ' Entrá a «Editar contornos» para dibujarlos sobre la foto.' : '';
		const hint =
			drawnCount > 0
				? 'Tocá un potrero para ver sus hectáreas.'
				: archivedCount > 0
					? `Los potreros activos todavía no tienen contorno; en gris punteado, los archivados.${invite}`
					: `Todavía no hay contornos.${invite}`;

		return (
			<Paper
				elevation={1}
				sx={mapCardSx}
			>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600 }}
				>
					{drawnCount} de {paddockCount} potreros dibujados
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
				>
					{hint}
				</Typography>
			</Paper>
		);
	}

	return (
		<Paper
			elevation={1}
			sx={mapCardSx}
		>
			<Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
				<Box>
					<Typography sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 }}>{paddock.name}</Typography>
					<Stack
						direction="row"
						spacing={0.75}
						sx={{ mt: 0.5 }}
					>
						<Chip
							size="small"
							label={paddock.kindLabel}
						/>
						{!paddock.isActive && (
							<Chip
								size="small"
								variant="outlined"
								label="Archivado"
							/>
						)}
					</Stack>
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					sx={{ color: 'primary.main' }}
					aria-label="Cerrar"
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Stack spacing={0.5}>
				<Figure
					label="Declaradas"
					value={formatHa(paddock.areaHa) ?? 'Sin cargar'}
				/>
				<Figure
					label="Medidas en el mapa"
					value={formatHa(boundary.measuredAreaHa) ?? '—'}
				/>
				{boundary.areaGapPct !== null && (
					<Figure
						label="Diferencia"
						value={signedPct(boundary.areaGapPct)}
						flagged={isAreaMismatch(boundary.areaGapPct)}
					/>
				)}
			</Stack>
			{boundary.drawnBy && (
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ display: 'block', mt: 1.5 }}
				>
					Dibujado por {boundary.drawnBy}
				</Typography>
			)}
		</Paper>
	);
}
