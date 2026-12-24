import { useState } from 'react';
import { Skeleton, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import LandUsesTable from './LandUsesTable';
import { GUTTER } from './lineTableSx';
import ProfileSection from './ProfileSection';
import ShownOfTotal from './ShownOfTotal';

/** What fits on sight: a paddock has one or two uses a year. */
const SHOWN = 5;

interface PaddockUseHistoryProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
}

/** «Historia del uso»: what the paddock had and when, newest first. Nothing while no use is recorded. */
export default function PaddockUseHistory({ paddock, canWrite }: PaddockUseHistoryProps) {
	const { data: covers = [], isLoading, isError } = usePaddockCovers(paddock.id);
	const [showAll, setShowAll] = useState(false);
	const shown = showAll ? covers : covers.slice(0, SHOWN);

	// «Hoy» already says there is no use recorded.
	if (!isError && covers.length === 0 && !(isLoading && paddock.currentCover)) return null;

	return (
		<ProfileSection
			flush
			title="Historia del uso"
		>
			{isLoading && (
				<Skeleton
					variant="rounded"
					height={120}
					sx={{ mx: GUTTER, mb: 2.5 }}
				/>
			)}
			{isError && (
				<Typography
					color="error"
					sx={{ px: GUTTER, pb: 2.5, fontSize: '0.875rem' }}
				>
					No se pudieron cargar los usos del suelo.
				</Typography>
			)}
			{covers.length > 0 && (
				<LandUsesTable
					covers={shown}
					all={covers}
					canWrite={canWrite}
				/>
			)}
			{covers.length > shown.length && (
				<ShownOfTotal
					shown={shown.length}
					total={covers.length}
					onShowAll={() => setShowAll(true)}
				/>
			)}
		</ProfileSection>
	);
}
