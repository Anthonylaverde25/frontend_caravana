import { useMemo, useState } from 'react';
import { Box, InputAdornment, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { OccupancyOverview } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';
import type { HerdNavigatorSelection } from '../../hooks/useHerdNavigatorSelection';
import NavigatorPaddockGroup from './NavigatorPaddockGroup';
import NavigatorBatchItem from './NavigatorBatchItem';
import NavigatorFreePaddocks from './NavigatorFreePaddocks';
import { matches, paddockMeta } from './navigatorFormat';

interface HerdNavigatorPaneProps {
	occupancy: OccupancyOverview;
	/** Activity of each own batch, by id: the list shows it beside the name. */
	activityOf: (batchId: number) => string | null;
	selection: HerdNavigatorSelection;
	onSelectPaddock: (id: number) => void;
	onSelectBatch: (id: number) => void;
}

/** Up to this many occupied paddocks every group starts open; above it, only the selected one. */
const OPEN_ALL_UP_TO = 6;

/**
 * The field at a glance: occupied paddocks with their batches (longest occupied first, the ones to
 * rotate on top), the batches in no paddock, and the paddocks at rest. It scrolls on its own, so a
 * large field never stretches the page.
 */
export function HerdNavigatorPane({
	occupancy,
	activityOf,
	selection,
	onSelectPaddock,
	onSelectBatch
}: HerdNavigatorPaneProps) {
	const [query, setQuery] = useState('');
	const occupied = useMemo(
		() =>
			occupancy.paddocks
				.filter((p) => p.isOccupied)
				.sort((a, b) => (b.daysOccupied ?? 0) - (a.daysOccupied ?? 0)),
		[occupancy.paddocks]
	);
	const free = useMemo(() => occupancy.paddocks.filter((p) => !p.isOccupied), [occupancy.paddocks]);
	const loose = useMemo(
		() => occupancy.withoutPaddock.filter((b) => !isTerminalBatchType(b.typeCode)),
		[occupancy.withoutPaddock]
	);
	const selectedPaddockId = useMemo(() => {
		if (selection?.kind === 'paddock') return selection.id;

		if (selection?.kind === 'batch')
			return occupied.find((p) => p.batches.some((b) => b.id === selection.id))?.id ?? null;

		return null;
	}, [selection, occupied]);
	const [toggled, setToggled] = useState<Record<number, boolean>>({});
	const isExpanded = (id: number) => toggled[id] ?? (occupied.length <= OPEN_ALL_UP_TO || id === selectedPaddockId);

	const visible = query.trim()
		? occupied
				.map((p) => ({
					...p,
					batches: matches(p.name, query) ? p.batches : p.batches.filter((b) => matches(b.name, query))
				}))
				.filter((p) => p.batches.length > 0)
		: occupied;
	const visibleLoose = query.trim() ? loose.filter((b) => matches(b.name, query)) : loose;
	const isBatch = (id: number) => selection?.kind === 'batch' && selection.id === id;

	return (
		<Box
			component="nav"
			aria-label="Potreros y lotes"
			sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}
		>
			<Box sx={{ p: 1.75, pb: 1.25, borderBottom: 1, borderColor: 'divider' }}>
				<TextField
					size="small"
					fullWidth
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Filtrar potreros o lotes"
					slotProps={{
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<FuseSvgIcon size={16}>heroicons-outline:magnifying-glass</FuseSvgIcon>
								</InputAdornment>
							)
						}
					}}
					sx={{ bgcolor: 'background.paper' }}
				/>
				<Typography sx={{ mt: 1, fontSize: '0.72rem', color: 'text.secondary' }}>
					{`${occupied.length} potreros ocupados · ${occupied.reduce((n, p) => n + p.batches.length, 0) + loose.length} lotes`}
				</Typography>
			</Box>
			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', py: 0.5 }}>
				{visible.map((p) => (
					<NavigatorPaddockGroup
						key={p.id}
						name={p.name}
						meta={paddockMeta(p)}
						heads={p.heads}
						expanded={query.trim() ? true : isExpanded(p.id)}
						selected={selection?.kind === 'paddock' && selection.id === p.id}
						onToggle={() => setToggled((t) => ({ ...t, [p.id]: !isExpanded(p.id) }))}
						onSelect={() => onSelectPaddock(p.id)}
					>
						{p.batches.map((b) => (
							<NavigatorBatchItem
								key={b.id}
								name={b.name}
								activity={activityOf(b.id)}
								heads={b.heads}
								selected={isBatch(b.id)}
								onSelect={() => onSelectBatch(b.id)}
							/>
						))}
					</NavigatorPaddockGroup>
				))}
				{visibleLoose.length > 0 && (
					<Box sx={{ py: 0.75 }}>
						<Typography
							sx={{
								px: 1.75,
								py: 0.75,
								fontSize: '0.7rem',
								fontWeight: 700,
								color: 'text.secondary',
								textTransform: 'uppercase',
								letterSpacing: '0.05em'
							}}
						>
							Sin potrero
						</Typography>
						{visibleLoose.map((b) => (
							<NavigatorBatchItem
								key={b.id}
								name={b.name}
								activity={activityOf(b.id)}
								heads={b.heads}
								selected={isBatch(b.id)}
								onSelect={() => onSelectBatch(b.id)}
							/>
						))}
					</Box>
				)}
				{!query.trim() && (
					<NavigatorFreePaddocks
						paddocks={free}
						selectedId={selection?.kind === 'paddock' ? selection.id : null}
						onSelect={onSelectPaddock}
					/>
				)}
				{query.trim() && visible.length === 0 && visibleLoose.length === 0 && (
					<Typography sx={{ px: 1.75, py: 2, fontSize: '0.8rem', color: 'text.secondary' }}>
						Ningún potrero ni lote coincide.
					</Typography>
				)}
			</Box>
		</Box>
	);
}

export default HerdNavigatorPane;
