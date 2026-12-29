import { useState } from 'react';
import {
	Alert,
	Chip,
	InputAdornment,
	Paper,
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
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { useToggleSet } from '@/ui/weighing/components/batch-weighing/useToggleSet';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import PassToGrowingDialog from '@/ui/batches/components/pass-to-growing/PassToGrowingDialog';
import ReleaseBullsBatchRows from './ReleaseBullsBatchRows';
import type { PaddockServiceGroup } from '@/core/service-orders/domain/rules/paddockService';
import type { ReleaseBullsWizard } from './useReleaseBullsWizard';

const COLUMNS = 4;

/**
 * "3. ¿Qué lotes entran al servicio?" of «Soltar toros»: the paddock by batch. The bulls loose here serve every
 * empty female of each batch marked, so the choice is by batch; the rows only show who enters. The ones kept to
 * breed come marked.
 */
export default function ReleaseBullsBatchesSection({ wizard, paddockId }: { wizard: ReleaseBullsWizard; paddockId: number }) {
	const { groups, selectedBatchIds, toggleBatch, exposedCount } = wizard;
	const { headSx } = useGridCellStyles();
	const [search, setSearch] = useState('');
	const opened = useToggleSet();
	const canTransfer = useCan()(Permission.HERD_TRANSFERS_WRITE);
	const [passing, setPassing] = useState<PaddockServiceGroup | null>(null);
	const term = search.trim().toLowerCase();
	const staying = groups.filter(
		(g) => g.blockedBy === null && g.empty.length > 0 && !selectedBatchIds.includes(g.batchId)
	);

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>3. ¿Qué lotes entran al servicio?</Typography>
			<Stack spacing={1.5}>
				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={1}
					alignItems={{ sm: 'center' }}
				>
					<TextField
						size="small"
						placeholder="Buscar caravana…"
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
					<Chip
						size="small"
						color="primary"
						label={`${exposedCount} vientre(s) entran`}
						sx={{
							fontWeight: 600,
							alignSelf: { xs: 'flex-start', sm: 'center' }
						}}
					/>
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
							<TableCell sx={{ ...headSx, minWidth: 200 }}>Caravana</TableCell>
							<TableCell sx={{ ...headSx, minWidth: 200 }}>Estado</TableCell>
							<TableCell sx={{ ...headSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{groups.length === 0 && (
							<SheetGridEmptyRow colSpan={COLUMNS}>No hay vientres en este potrero.</SheetGridEmptyRow>
						)}
						{groups.map((group) => (
							<ReleaseBullsBatchRows
								key={group.batchId}
								group={group}
								columns={COLUMNS}
								served={selectedBatchIds.includes(group.batchId)}
								term={term}
								opened={opened.keys.has(String(group.batchId))}
								onToggleOpen={() =>
									opened.toggle(String(group.batchId), !opened.keys.has(String(group.batchId)))
								}
								onToggleServed={(on) => toggleBatch(group.batchId, on)}
								onPassToGrowing={canTransfer ? () => setPassing(group) : undefined}
							/>
						))}
					</TableBody>
				</SheetGrid>

				{selectedBatchIds.length > 0 && staying.length > 0 && (
					<Alert
						severity="info"
						sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}
					>
						{`${staying.map((g) => g.name).join(', ')} también ${staying.length > 1 ? 'están' : 'está'} en el potrero: al soltar los toros te preguntamos qué hacer.`}
					</Alert>
				)}
			</Stack>
			{passing && (
				<PassToGrowingDialog
					source={{ id: passing.batchId, name: passing.name }}
					paddockId={paddockId}
					heifers={passing.passable}
					onClose={() => setPassing(null)}
					// Marked whatever its type: the user has just asked for it.
					onDone={(result) => {
						toggleBatch(result.batch_id, true);
						setPassing(null);
					}}
				/>
			)}
		</Paper>
	);
}
