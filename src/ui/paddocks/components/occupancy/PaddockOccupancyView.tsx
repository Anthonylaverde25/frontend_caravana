import { useState } from 'react';
import { Alert, Box, Chip, Stack, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { CurrentPaddock } from '@/core/paddocks/domain/entities/Paddock';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useCan } from '@/features/access/useCan';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import MoveBatchToPaddockDialog from '../move/MoveBatchToPaddockDialog';
import RotatePaddockDialog from '../rotate/RotatePaddockDialog';
import PaddockOccupancyCard from './PaddockOccupancyCard';
import StartBatchServiceDialog from '@/ui/batches/components/dialogs/StartBatchServiceDialog';

type MovingBatch = { id: number; name: string; currentPaddock: CurrentPaddock | null };

/** "Potreros" in /herd: every paddock with its batches or its rest, and the batches in none. */
export default function PaddockOccupancyView() {
	const { data, isLoading } = usePaddockOccupancy();
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const [rotating, setRotating] = useState<PaddockOccupancy | null>(null);
	const [moving, setMoving] = useState<MovingBatch | null>(null);
	const canStartService = useCan()(Permission.BREEDING_SERVICES_WRITE);
	// «Soltar toros»: the service starts where the batch is, this paddock (P12).
	const [releasing, setReleasing] = useState<{ id: number; name: string } | null>(null);

	if (isLoading || !data) return null;

	const fromPaddock = (batchId: number, name: string, p: PaddockOccupancy) =>
		setMoving({
			id: batchId,
			name,
			currentPaddock: {
				id: p.id,
				name: p.name,
				kind: p.kind,
				since: p.batches.find((b) => b.id === batchId)?.since ?? ''
			}
		});

	return (
		<Stack
			spacing={2}
			sx={{ p: { xs: 2, md: 3 } }}
		>
			{data.paddocks.length === 0 && (
				<Alert
					severity="info"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					Todavía no hay potreros. Cargalos en Configuración → Potreros.
				</Alert>
			)}
			<Box
				sx={{
					display: 'grid',
					gap: 2,
					gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }
				}}
			>
				{data.paddocks.map((p) => (
					<PaddockOccupancyCard
						key={p.id}
						paddock={p}
						canMove={canMove}
						onRotate={setRotating}
						onMoveBatch={fromPaddock}
						onReleaseBulls={canStartService ? setReleasing : null}
					/>
				))}
			</Box>
			{data.withoutPaddock.length > 0 && (
				<Box>
					<Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary', mb: 1 }}>
						{`Sin potrero (${data.withoutPaddock.length})`}
					</Typography>
					<Stack
						direction="row"
						spacing={1}
						flexWrap="wrap"
						useFlexGap
					>
						{data.withoutPaddock.map((b) => (
							<Chip
								key={b.id}
								size="small"
								variant="outlined"
								label={`${b.name} · ${b.heads} cab.`}
								onClick={
									canMove
										? () => setMoving({ id: b.id, name: b.name, currentPaddock: null })
										: undefined
								}
							/>
						))}
					</Stack>
				</Box>
			)}
			<RotatePaddockDialog
				paddock={rotating}
				onClose={() => setRotating(null)}
			/>
			{moving && (
				<MoveBatchToPaddockDialog
					open
					onClose={() => setMoving(null)}
					batch={moving}
				/>
			)}
			{releasing && (
				<StartBatchServiceDialog
					open
					onClose={() => setReleasing(null)}
					batch={releasing}
				/>
			)}
		</Stack>
	);
}
