import React, { useMemo, useState } from 'react';
import {
	Alert,
	Chip,
	InputAdornment,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import SheetGridGroupRow from '@/components/sheet-grid/SheetGridGroupRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import PaddockFemaleRow from './PaddockFemaleRow';
import type { PaddockServiceGroup } from './useReleaseBullsWizard';

interface PaddockBatchesStepProps {
	paddockName: string;
	groups: PaddockServiceGroup[];
	selectedBatchIds: number[];
	onToggleBatch: (batchId: number, on: boolean) => void;
	exposedCount: number;
}

const COLUMNS = 4;

/**
 * Step 1 of «Soltar toros»: the females of the paddock grouped by batch. The bulls loose here serve
 * every empty female of each batch marked, so the choice is by batch; the rows only show who enters.
 */
export function PaddockBatchesStep({
	paddockName,
	groups,
	selectedBatchIds,
	onToggleBatch,
	exposedCount
}: PaddockBatchesStepProps) {
	const { headSx } = useGridCellStyles();
	const [search, setSearch] = useState('');
	const [opened, setOpened] = useState<Set<number>>(new Set());
	const term = search.trim().toLowerCase();
	const marked = groups.filter((g) => selectedBatchIds.includes(g.batchId));
	const leftOut = groups.filter(
		(g) => g.blockedBy === null && g.empty.length > 0 && !selectedBatchIds.includes(g.batchId)
	);

	const shown = useMemo(
		() =>
			groups.map((g) => ({
				group: g,
				females: [...g.empty, ...g.pregnant].filter(
					(f) => term === '' || (f.identification ?? '').toLowerCase().includes(term)
				)
			})),
		[groups, term]
	);

	const toggleOpen = (batchId: number) =>
		setOpened((prev) => {
			const next = new Set(prev);

			if (next.has(batchId)) next.delete(batchId);
			else next.add(batchId);

			return next;
		});

	return (
		<Stack spacing={1.5}>
			<Alert
				severity="info"
				sx={{ fontSize: '0.8rem', py: 0.5 }}
			>
				{`Los toros sueltos en ${paddockName} sirven a todas las vacías de los lotes marcados: una sola orden para todos. Las preñadas quedan afuera de la orden.`}
			</Alert>
			{leftOut.length > 0 && (
				<Alert
					severity="warning"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					{`${leftOut.map((g) => g.name).join(', ')} queda${leftOut.length > 1 ? 'n' : ''} en el potrero con los toros: en «Revisión del lugar» decidís sumarlo o moverlo a otro potrero.`}
				</Alert>
			)}

			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				spacing={1}
				alignItems={{ sm: 'center' }}
			>
				<TextField
					size="small"
					placeholder="Buscar vientre…"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					sx={{ flex: 1 }}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon
									size={16}
									color="action"
								>
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						)
					}}
				/>
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Chip
						size="small"
						color="primary"
						label={`${exposedCount} vientre(s) entran`}
						sx={{ fontWeight: 700 }}
					/>
					<Chip
						size="small"
						variant="outlined"
						label={`${marked.length} lote(s)`}
						sx={{ fontWeight: 600 }}
					/>
				</Stack>
			</Stack>

			<SheetGrid
				minWidth={520}
				maxHeight={380}
			>
				<TableHead>
					<TableRow>
						<TableCell
							align="center"
							sx={{ ...headSx, width: 44, px: 0 }}
						>
							#
						</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 200 }}>Vientre</TableCell>
						<TableCell sx={{ ...headSx, width: 180 }}>Estado</TableCell>
						<TableCell sx={{ ...headSx, width: 48 }} />
					</TableRow>
				</TableHead>
				<TableBody>
					{groups.length === 0 ? (
						<SheetGridEmptyRow colSpan={COLUMNS}>No hay vientres en este potrero.</SheetGridEmptyRow>
					) : (
						shown.map(({ group, females }) => {
							const served = selectedBatchIds.includes(group.batchId);
							const canServe = group.blockedBy === null && group.empty.length > 0;
							const open = term !== '' || opened.has(group.batchId);

							return (
								<React.Fragment key={group.batchId}>
									<SheetGridGroupRow
										colSpan={COLUMNS}
										name={group.name}
										caption={`${group.empty.length} vacía(s) · ${group.pregnant.length} preñada(s)`}
										check={{
											checked: served,
											indeterminate: false,
											disabled: !canServe,
											onChange: (on) => onToggleBatch(group.batchId, on)
										}}
										fold={{
											open,
											disabled: term !== '' || females.length === 0,
											onToggle: () => toggleOpen(group.batchId)
										}}
										trailing={
											!canServe && (
												<Typography
													variant="caption"
													color="warning.main"
													sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
												>
													{group.blockedBy ?? 'Sin vientres vacíos'}
												</Typography>
											)
										}
									/>
									{open &&
										females.map((f, i) => (
											<PaddockFemaleRow
												key={f.id}
												index={i}
												female={f}
												served={served}
											/>
										))}
								</React.Fragment>
							);
						})
					)}
				</TableBody>
			</SheetGrid>
		</Stack>
	);
}

export default PaddockBatchesStep;
