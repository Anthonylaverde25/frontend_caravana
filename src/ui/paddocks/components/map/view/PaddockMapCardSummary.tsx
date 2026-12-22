import { Box, Typography } from '@mui/material';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import PaddockAreaFigures from '../../shared/PaddockAreaFigures';

/** The card stays short: the full list is one click away, in «Abrir potrero». */
const MAX_BATCHES = 5;

interface PaddockMapCardSummaryProps {
	paddock: Paddock;
	occupancy: PaddockOccupancy | null;
	drawnBy: string | null;
	/** Only figures, without «Usar las medidas»: the assistant's drawer. */
	readOnly?: boolean;
}

function figuresOf(paddock: PaddockOccupancy): [string, string][] {
	if (!paddock.isOccupied) {
		if (paddock.daysResting === null) return [];

		const target = paddock.effectiveRestTargetDays;

		return [
			['Libre desde', formatDate(paddock.lastLeftOn)],
			...(target === null
				? []
				: [
						[
							paddock.restTargetDays === null ? 'Objetivo por defecto' : 'Descanso objetivo',
							daysLabel(target)
						] as [string, string]
					])
		];
	}

	return [
		['Cabezas', paddock.heads.toLocaleString('es-AR')],
		['Kg en pie', paddock.totalKg ? `${Math.round(paddock.totalKg).toLocaleString('es-AR')} kg` : '—'],
		...(paddock.headsPerHa === null
			? []
			: [['Carga', `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`] as [string, string]]),
		['Desde', formatDate(paddock.occupiedSince)]
	];
}

/** Figures of the paddock today, its batches (or the last one it had) and its hectares. */
export default function PaddockMapCardSummary({
	paddock,
	occupancy,
	drawnBy,
	readOnly = false
}: PaddockMapCardSummaryProps) {
	const isFree = occupancy !== null && !occupancy.isOccupied;
	const { data: stays } = usePaddockHistory(isFree ? paddock.id : null);
	const figures = occupancy ? figuresOf(occupancy) : [];
	// A batch that came and went the same day has several stays: it is told once.
	const lastStays = isFree
		? (stays ?? []).filter(
				(stay, index, all) =>
					stay.leftOn !== null &&
					stay.leftOn === occupancy.lastLeftOn &&
					all.findIndex((other) => other.batchId === stay.batchId && other.leftOn === stay.leftOn) === index
			)
		: [];
	const rows = isFree
		? lastStays.map((s) => ({
				key: s.id,
				name: s.batchName ?? 'Lote sin nombre',
				detail: `hasta el ${formatDate(s.leftOn)}`
			}))
		: (occupancy?.batches ?? []).map((b) => ({
				key: b.id,
				name: b.name,
				detail: `${b.heads.toLocaleString('es-AR')} cab.`
			}));
	const title = isFree
		? rows.length > 1
			? 'Últimos lotes'
			: 'Último lote'
		: `${rows.length} ${rows.length === 1 ? 'lote' : 'lotes'}`;

	return (
		<Box sx={{ px: 2, py: 1.5 }}>
			{figures.length > 0 && (
				<Box
					component="dl"
					sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}
				>
					{figures.map(([label, value]) => (
						<Box key={label}>
							<Typography
								component="dt"
								sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
							>
								{label}
							</Typography>
							<Typography
								component="dd"
								sx={{
									m: 0,
									fontSize: '1.05rem',
									fontWeight: 600,
									lineHeight: 1.35,
									fontVariantNumeric: 'tabular-nums'
								}}
							>
								{value}
							</Typography>
						</Box>
					))}
				</Box>
			)}

			{rows.length > 0 && (
				<Box sx={{ mt: 1.5, pt: 1.25, borderTop: 1, borderColor: 'divider' }}>
					<Typography
						component="h3"
						sx={{ fontSize: '0.8rem', fontWeight: 600 }}
					>
						{title}
					</Typography>
					{rows.slice(0, MAX_BATCHES).map((row) => (
						<Box
							key={row.key}
							sx={{
								display: 'flex',
								justifyContent: 'space-between',
								gap: 1.5,
								py: 0.9,
								borderBottom: 1,
								borderColor: 'divider',
								fontSize: '0.84rem'
							}}
						>
							<span>{row.name}</span>
							<Box
								component="span"
								sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
							>
								{row.detail}
							</Box>
						</Box>
					))}
					{rows.length > MAX_BATCHES && (
						<Typography sx={{ pt: 0.9, fontSize: '0.8rem', color: 'text.secondary' }}>
							y {rows.length - MAX_BATCHES} más, en «{isFree ? 'Movimientos' : 'Abrir potrero'}»
						</Typography>
					)}
				</Box>
			)}

			<PaddockAreaFigures
				paddock={paddock}
				readOnly={readOnly}
			/>
			{drawnBy && (
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ display: 'block', mt: 1 }}
				>
					Contorno dibujado por {drawnBy}
				</Typography>
			)}
		</Box>
	);
}
