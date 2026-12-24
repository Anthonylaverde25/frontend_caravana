import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Marker } from 'maplibre-gl';
import { Box, ButtonBase } from '@mui/material';
import type { LngLat } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { useFieldMap } from '@/components/field-map/fieldMapContext';
import { USE_COLORS } from './paddockPaint';
import PillWaterDrop from './PillWaterDrop';
import type { PillFit } from './usePillFit';

/** Filled = with animals, ring = empty (blue under a crop), grey = a pen or an archived paddock: told by shape, not only by hue. */
export type PillMark = 'occupied' | 'free' | 'crop' | 'neutral';

export interface PaddockPill {
	paddockId: number;
	name: string;
	line: string;
	/** What is left of the line where the whole one does not fit. */
	shortLine: string;
	mark: PillMark;
	/** "Anegado", said beside its name; null in a dry one. */
	water: string | null;
	centroid: LngLat;
	/** Hectares drawn: when labels collide the larger paddock keeps its own. */
	areaHa: number;
}

interface PaddockMapPillProps {
	pill: PaddockPill;
	selected: boolean;
	/** What fits at this zoom, and where; of a hidden one only its drop stays, or nothing in a dry paddock. */
	fit: PillFit;
	onSelect: (paddockId: number) => void;
}

const MARK_SX: Record<PillMark, object> = {
	occupied: { bgcolor: '#C2410C', border: '2px solid #FFFFFF' },
	free: { border: '3px solid #059669' },
	crop: { border: `3px solid ${USE_COLORS.CROP}` },
	neutral: { bgcolor: '#64748B', border: '2px solid #FFFFFF' }
};

/** Name and state of a paddock over its outline. Fixed colors: it sits on a photo, not on the theme. */
export default function PaddockMapPill({ pill, selected, fit, onSelect }: PaddockMapPillProps) {
	const map = useFieldMap();
	const [element] = useState(() => document.createElement('div'));
	const [lng, lat] = pill.centroid;
	const { size, shift } = fit;
	const marker = useRef<Marker | null>(null);
	const hidden = size === 'hidden';
	const gone = hidden && !pill.water;

	useEffect(() => {
		if (!map) return undefined;

		const placed = new Marker({ element, anchor: 'center' }).setLngLat([lng, lat]).addTo(map);
		marker.current = placed;

		return () => {
			placed.remove();
		};
	}, [map, element, lng, lat]);

	useEffect(() => {
		marker.current?.setOffset([0, shift]);
	}, [map, lng, lat, shift]);

	useEffect(() => {
		element.style.display = gone ? 'none' : '';
		element.style.zIndex = selected ? '2' : '1';
	}, [element, gone, selected]);

	return createPortal(
		<ButtonBase
			onClick={(event) => {
				event.stopPropagation();
				onSelect(pill.paddockId);
			}}
			aria-pressed={selected}
			title={size === 'short' && pill.shortLine !== pill.line ? pill.line : undefined}
			aria-label={hidden && pill.water ? `${pill.name}: ${pill.water}` : undefined}
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 0.75,
				px: hidden ? 0.6 : 1,
				py: 0.6,
				borderRadius: '8px',
				textAlign: 'left',
				whiteSpace: 'nowrap',
				bgcolor: selected ? '#0F172A' : '#FFFFFF',
				color: selected ? '#FFFFFF' : '#1F232B',
				boxShadow: '0 1px 3px rgba(15, 23, 42, 0.35)',
				'&:focus-visible': { outline: '3px solid #5472D3', outlineOffset: 2 }
			}}
		>
			{!hidden && (
				<>
					<Box
						aria-hidden="true"
						sx={{
							width: 11,
							height: 11,
							borderRadius: '50%',
							flexShrink: 0,
							boxSizing: 'border-box',
							...MARK_SX[pill.mark]
						}}
					/>
					<Box component="span">
						<Box
							component="span"
							sx={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.3 }}
						>
							{pill.name}
						</Box>
						<Box
							component="span"
							sx={{ display: 'block', fontSize: '0.74rem', lineHeight: 1.3 }}
						>
							{size === 'full' ? pill.line : pill.shortLine}
						</Box>
					</Box>
				</>
			)}
			{pill.water && (
				<PillWaterDrop
					label={pill.water}
					selected={selected}
				/>
			)}
		</ButtonBase>,
		element
	);
}
