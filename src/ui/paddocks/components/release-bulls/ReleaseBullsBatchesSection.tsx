import { useState } from 'react';
import {
	Alert,
	Box,
	Button,
	Checkbox,
	Collapse,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import PaddockFemaleRow from './PaddockFemaleRow';
import type { PaddockServiceGroup } from './useReleaseBullsWizard';

interface ReleaseBullsBatchesSectionProps {
	paddockName: string;
	groups: PaddockServiceGroup[];
	selectedBatchIds: number[];
	onToggleBatch: (batchId: number, on: boolean) => void;
}

/**
 * Compact batch selector for «Soltar toros»: each batch in the paddock is a checkable card
 * with an optional expandable female list so the screen stays focused.
 */
export default function ReleaseBullsBatchesSection({
	paddockName,
	groups,
	selectedBatchIds,
	onToggleBatch
}: ReleaseBullsBatchesSectionProps) {
	const { headSx } = useGridCellStyles();
	const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

	const leftOut = groups.filter(
		(g) => g.blockedBy === null && g.empty.length > 0 && !selectedBatchIds.includes(g.batchId)
	);

	const toggleExpanded = (batchId: number) =>
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(batchId)) next.delete(batchId);
			else next.add(batchId);
			return next;
		});

	return (
		<Box>
			<Stack
				direction="row"
				alignItems="baseline"
				justifyContent="space-between"
				spacing={1}
				sx={{ mb: 1 }}
			>
				<Typography sx={{ fontSize: '0.88rem', fontWeight: 700, color: 'text.primary' }}>
					{`Lotes en ${paddockName}`}
				</Typography>
				<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
					Entran todas las vacías de cada lote marcado; las preñadas quedan fuera
				</Typography>
			</Stack>

			{groups.length === 0 ? (
				<Alert
					severity="info"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					No hay vientres en este potrero.
				</Alert>
			) : (
				<Stack spacing={1}>
					{groups.map((group) => {
						const served = selectedBatchIds.includes(group.batchId);
						const canServe = group.blockedBy === null && group.empty.length > 0;
						const females = [...group.empty, ...group.pregnant];
						const isExpanded = expandedIds.has(group.batchId);

						return (
							<Box
								key={group.batchId}
								sx={(theme) => ({
									borderRadius: '8px',
									border: 1,
									borderColor: served
										? alpha(theme.palette.primary.main, 0.35)
										: alpha(theme.palette.text.primary, 0.1),
									bgcolor: served
										? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.06)
										: theme.palette.mode === 'dark'
											? 'rgba(255,255,255,0.03)'
											: '#F8FAFC',
									overflow: 'hidden'
								})}
							>
								<Stack
									direction="row"
									alignItems="center"
									justifyContent="space-between"
									spacing={1}
									sx={{ px: 1.5, py: 1 }}
								>
									<Stack
										direction="row"
										alignItems="center"
										spacing={1}
										sx={{ minWidth: 0, flex: 1 }}
									>
										<Checkbox
											size="small"
											checked={served}
											disabled={!canServe}
											onChange={(_, checked) => onToggleBatch(group.batchId, checked)}
											sx={{ p: 0.5 }}
										/>
										<Box sx={{ minWidth: 0 }}>
											<Typography
												noWrap
												sx={{ fontSize: '0.86rem', fontWeight: 700, color: 'text.primary' }}
											>
												{group.name}
											</Typography>
											<Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>
												<Box
													component="span"
													sx={{ fontWeight: 700, color: 'text.primary' }}
												>
													{`${group.empty.length} vacía(s)`}
												</Box>
												{group.pregnant.length > 0 ? ` · ${group.pregnant.length} preñada(s)` : ''}
												{!canServe && (
													<Box
														component="span"
														sx={{ ml: 1, color: 'warning.dark', fontWeight: 600 }}
													>
														{`· ${group.blockedBy ?? 'Sin vientres vacíos'}`}
													</Box>
												)}
											</Typography>
										</Box>
									</Stack>

									{females.length > 0 && (
										<Button
											size="small"
											variant="text"
											onClick={() => toggleExpanded(group.batchId)}
											endIcon={
												<FuseSvgIcon size={14}>
													{isExpanded
														? 'heroicons-outline:chevron-up'
														: 'heroicons-outline:chevron-down'}
												</FuseSvgIcon>
											}
											sx={{
												textTransform: 'none',
												fontSize: '0.75rem',
												fontWeight: 600,
												color: 'text.secondary',
												flexShrink: 0,
												borderRadius: '6px',
												'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
											}}
										>
											{isExpanded ? 'Ocultar' : `Ver vientres (${females.length})`}
										</Button>
									)}
								</Stack>

								<Collapse
									in={isExpanded}
									unmountOnExit
								>
									<Box sx={{ px: 1.5, pb: 1.5 }}>
										<SheetGrid
											minWidth={420}
											maxHeight={200}
										>
											<TableHead>
												<TableRow>
													<TableCell
														align="center"
														sx={{ ...headSx, width: 40, px: 0 }}
													>
														#
													</TableCell>
													<TableCell sx={{ ...headSx, minWidth: 160 }}>Vientre</TableCell>
													<TableCell sx={{ ...headSx, width: 140 }}>Estado</TableCell>
													<TableCell sx={{ ...headSx, width: 44 }} />
												</TableRow>
											</TableHead>
											<TableBody>
												{females.map((female, index) => (
													<PaddockFemaleRow
														key={female.id}
														index={index}
														female={female}
														served={served}
													/>
												))}
											</TableBody>
										</SheetGrid>
									</Box>
								</Collapse>
							</Box>
						);
					})}
				</Stack>
			)}

			{leftOut.length > 0 && (
				<Alert
					severity="warning"
					sx={{ mt: 1, fontSize: '0.78rem', py: 0.4, borderRadius: '6px' }}
				>
					{`${leftOut.map((g) => g.name).join(', ')} queda${leftOut.length > 1 ? 'n' : ''} en el potrero con los toros: definí qué hacer en «Revisión del lugar» a la derecha.`}
				</Alert>
			)}
		</Box>
	);
}
