import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Box, Skeleton } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { usePaddockOccupancy } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import PaddockSidebarList from './PaddockSidebarList';
import PaddockDetailPanel from './PaddockDetailPanel';
import PaddockBatchDialogs from './PaddockBatchDialogs';

/**
 * Operational sort order: longest-occupied paddocks first (next to rotate),
 * followed by longest-resting paddocks (ready to receive stock), then unused.
 */
function sortPaddocks(paddocks: PaddockOccupancy[]): PaddockOccupancy[] {
	return [...paddocks].sort((a, b) => {
		if (a.isOccupied !== b.isOccupied) return a.isOccupied ? -1 : 1;
		if (a.isOccupied) return (b.daysOccupied ?? 0) - (a.daysOccupied ?? 0);
		return (b.daysResting ?? -1) - (a.daysResting ?? -1);
	});
}

/**
 * "Potreros" tab in /herd and /herd-b2: selectable paddock cards in a left sidebar
 * paired with the chosen paddock's detail sheet and operational actions on the right.
 */
export default function PaddockOccupancyView() {
	const [searchParams, setSearchParams] = useSearchParams();
	const { data, isLoading } = usePaddockOccupancy();
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const canStartService = useCan()(Permission.BREEDING_SERVICES_WRITE);
	const actions = useHerdNavigatorActions();

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null) : []),
		[batchData]
	);

	const batchesById = useMemo(() => new Map(ownBatches.map((b) => [b.id, b])), [ownBatches]);

	const sortedPaddocks = useMemo(() => (data ? sortPaddocks(data.paddocks) : []), [data]);

	const rawParam = searchParams.get('paddock');
	const paramId = rawParam && /^\d+$/.test(rawParam) ? Number(rawParam) : null;

	const selectedPaddock = useMemo(() => {
		if (sortedPaddocks.length === 0) return null;
		if (paramId !== null) {
			const matched = sortedPaddocks.find((p) => p.id === paramId);
			if (matched) return matched;
		}
		return sortedPaddocks[0];
	}, [sortedPaddocks, paramId]);

	const selectPaddock = useCallback(
		(paddockId: number) => {
			const next = new URLSearchParams(searchParams);
			next.set('paddock', String(paddockId));
			setSearchParams(next, { replace: true });
		},
		[searchParams, setSearchParams]
	);

	// Keep the URL param aligned when opening the tab with no (or stale) paddock id.
	useEffect(() => {
		if (!selectedPaddock) return;
		if (paramId !== selectedPaddock.id) {
			selectPaddock(selectedPaddock.id);
		}
	}, [selectedPaddock, paramId, selectPaddock]);

	if (isLoading || !data) {
		return (
			<Box sx={{ p: { xs: 2, md: 3 } }}>
				<Skeleton
					variant="rounded"
					height={520}
				/>
			</Box>
		);
	}

	if (sortedPaddocks.length === 0) {
		return (
			<Box sx={{ p: { xs: 2, md: 3 } }}>
				<Alert
					severity="info"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					Todavía no hay potreros. Cargalos en Configuración → Potreros.
				</Alert>
			</Box>
		);
	}

	return (
		<>
			<Box
				sx={(theme) => ({
					display: 'flex',
					flexDirection: 'column',
					[theme.breakpoints.up('md')]: {
						flexDirection: 'row',
						height: 'calc(100vh - 240px)',
						minHeight: 520
					}
				})}
			>
				<Box
					sx={(theme) => ({
						width: '100%',
						maxHeight: 380,
						borderBottom: `1px solid ${theme.palette.divider}`,
						bgcolor: 'background.default',
						borderRadius: '7px 7px 0 0',
						overflow: 'hidden',
						display: 'flex',
						flexDirection: 'column',
						minHeight: 0,
						[theme.breakpoints.up('md')]: {
							width: 350,
							flexShrink: 0,
							maxHeight: 'none',
							height: '100%',
							borderRadius: '7px 0 0 7px',
							borderBottom: 'none',
							borderRight: `1px solid ${theme.palette.divider}`
						},
						[theme.breakpoints.up('lg')]: {
							width: 380
						}
					})}
				>
					<PaddockSidebarList
						paddocks={sortedPaddocks}
						withoutPaddock={data.withoutPaddock}
						selectedId={selectedPaddock?.id ?? null}
						canMove={canMove}
						onSelectPaddock={selectPaddock}
						onAssignLooseBatch={(batch) =>
							actions.move({ id: batch.id, name: batch.name, currentPaddock: null })
						}
					/>
				</Box>

				<Box
					sx={{
						position: 'relative',
						flex: 1,
						minWidth: 0,
						minHeight: 0,
						overflow: 'visible'
					}}
				>
					{selectedPaddock && (
						<PaddockDetailPanel
							paddock={selectedPaddock}
							batchesById={batchesById}
							canMove={canMove}
							canStartService={canStartService}
							actions={actions}
						/>
					)}
				</Box>
			</Box>

			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
		</>
	);
}
