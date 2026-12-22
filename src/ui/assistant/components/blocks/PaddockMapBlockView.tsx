import { lazy, Suspense, useRef } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import type { BlockSize, PaddockMapBlock } from '@/core/assistant/domain/AssistantTypes';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { useNearView } from './paddock-map/useNearView';

// Lazy: MapLibre is only downloaded when an answer brings a map.
const PaddockMapCanvas = lazy(() => import('./paddock-map/PaddockMapCanvas'));

const HEIGHT: Record<BlockSize, number> = { compact: 320, full: 520 };

interface PaddockMapBlockViewProps {
	block: PaddockMapBlock;
	size?: BlockSize;
}

/** Paddocks on the satellite map, painted with their state when the answer was given. Read-only. */
export function PaddockMapBlockView({ block, size = 'compact' }: PaddockMapBlockViewProps) {
	const frameRef = useRef<HTMLDivElement | null>(null);
	const near = useNearView(frameRef);
	const height = HEIGHT[size];
	const placeholder = (
		<Skeleton
			variant="rounded"
			height={height}
			sx={{ borderRadius: '8px' }}
		/>
	);

	return (
		<Box sx={{ width: '100%' }}>
			<Typography sx={{ fontSize: size === 'full' ? '0.95rem' : '0.8rem', fontWeight: 700, mb: 0.5 }}>
				{block.title}
			</Typography>
			<Box
				ref={frameRef}
				sx={{ minHeight: height }}
			>
				{near ? (
					<Suspense fallback={placeholder}>
						<PaddockMapCanvas
							block={block}
							height={height}
							compact={size === 'compact'}
						/>
					</Suspense>
				) : (
					placeholder
				)}
			</Box>
			<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.5 }}>
				{[
					`Estado al ${formatDate(block.as_of)}`,
					block.undrawn.length > 0 ? `Sin dibujar: ${block.undrawn.join(', ')}` : null,
					size === 'compact' ? 'Foto: Powered by Esri' : null
				]
					.filter(Boolean)
					.join(' · ')}
			</Typography>
		</Box>
	);
}

export default PaddockMapBlockView;
