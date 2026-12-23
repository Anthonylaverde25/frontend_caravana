import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverLabel } from '@/core/paddocks/domain/rules/paddockCoverRules';
import {
	OCCUPIED_LIMITS,
	occupiedStep,
	RestStage,
	restStageOf,
	standingCrop
} from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel } from '@/core/paddocks/domain/rules/paddockRules';

interface Tone {
	bg: string;
	fg: string;
	bar: string;
}

const OCCUPIED: Tone = { bg: '#FEF3C7', fg: '#92400E', bar: '#D97706' };
const OCCUPIED_LONG: Tone = { bg: '#FFEDD5', fg: '#9A3412', bar: '#C2410C' };
const CROP: Tone = { bg: '#E0F2FE', fg: '#075985', bar: '#0EA5E9' };
const REST: Record<RestStage, Tone> = {
	NEW: { bg: '#F1F3F5', fg: '#374151', bar: '#64748B' },
	RECOVERING: { bg: '#E8F5E4', fg: '#2F5D27', bar: '#4D9A41' },
	READY: { bg: '#D1FAE5', fg: '#065F46', bar: '#047857' },
	PAST: { bg: '#EDE9FE', fg: '#5B21B6', bar: '#7C3AED' }
};

/** What the band says of the paddock; null for a pen or a paddock with no use on record. */
function readingOf(
	paddock: PaddockOccupancy
): { tone: Tone; label: string; note: string; ratio: number | null } | null {
	if (paddock.kind === 'PEN') return null;

	if (paddock.isOccupied) {
		const days = paddock.daysOccupied ?? 0;

		return {
			tone: occupiedStep(days) === 2 ? OCCUPIED_LONG : OCCUPIED,
			label: days === 0 ? 'Ocupado desde hoy' : `Ocupado hace ${daysLabel(days)}`,
			note: '',
			ratio: days / OCCUPIED_LIMITS[1]
		};
	}

	const crop = standingCrop(paddock);

	// Empty, but growing something to harvest: its days are not rest, so there is no bar.
	if (crop) return { tone: CROP, label: coverLabel(crop), note: '', ratio: null };

	const stage = restStageOf(paddock);
	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	if (stage === null || days === null || target === null) return null;

	const rested = stage === 'READY' || stage === 'PAST';

	return {
		tone: REST[stage],
		label: rested
			? `${stage === 'PAST' ? 'Pasado' : 'Listo'} · descansó ${daysLabel(days)}`
			: `Descansa ${days} de ${daysLabel(target)}`,
		note: stage === 'PAST' ? `+${days - target} d` : `${Math.min(100, Math.round((days / target) * 100))} %`,
		ratio: days / target
	};
}

/** State of the chosen paddock at a glance: how long it has been occupied, or how far its rest is. */
export default function PaddockRestBand({ paddock }: { paddock: PaddockOccupancy }) {
	const reading = readingOf(paddock);

	if (!reading) return null;

	const { tone, label, note, ratio } = reading;

	return (
		<Box sx={{ px: 1.75, py: 1.5, borderRadius: '8px', bgcolor: tone.bg, color: tone.fg }}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
				<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{label}</Typography>
				<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{note}</Typography>
			</Box>
			{ratio !== null && (
				<Box
					sx={{
						mt: 1,
						height: 8,
						borderRadius: '4px',
						bgcolor: 'rgba(15, 23, 42, 0.14)',
						overflow: 'hidden'
					}}
				>
					<Box sx={{ height: 8, width: `${Math.min(100, ratio * 100)}%`, bgcolor: tone.bar }} />
				</Box>
			)}
		</Box>
	);
}
