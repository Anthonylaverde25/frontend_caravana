import { useState } from 'react';
import { Box, Skeleton, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import HerdBatchSection, { HerdBatchSectionAction } from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import RegisterCoverDialog from '../cover/RegisterCoverDialog';
import RemoveCoverDialog from '../cover/RemoveCoverDialog';

interface PaddockLandUseTabProps {
	paddock: { id: number; name: string };
	canWrite: boolean;
	/** Opens «Registrar uso»; the page owns it because the side sheet opens it too. */
	onRegister: () => void;
}

const COLUMNS = 8;

/** "Uso del suelo": what the paddock was used for over time and its plants, newest first. */
export default function PaddockLandUseTab({ paddock, canWrite, onRegister }: PaddockLandUseTabProps) {
	const { data: covers = [], isLoading, isError } = usePaddockCovers(paddock.id);
	const { headSx, indexSx, textCellSx } = useGridCellStyles();
	const [addingPast, setAddingPast] = useState(false);
	const [removing, setRemoving] = useState<PaddockCover | null>(null);
	const cell = { ...textCellSx, whiteSpace: 'normal', py: 1 } as const;
	const current = covers.find((c) => c.isCurrent) ?? null;
	const oldestStart = covers[covers.length - 1]?.startedOn ?? null;

	return (
		<HerdBatchSection
			title="Uso del suelo"
			actions={
				canWrite && (
					<>
						{oldestStart && (
							<HerdBatchSectionAction
								label="Cargar uso anterior"
								onClick={() => setAddingPast(true)}
							/>
						)}
						<HerdBatchSectionAction
							label="Registrar uso"
							onClick={onRegister}
						/>
					</>
				)
			}
		>
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={200}
				/>
			) : (
				<SheetGrid minWidth={900}>
					<TableHead>
						<TableRow>
							<TableCell sx={indexSx}>#</TableCell>
							<TableCell sx={{ ...headSx, width: 180 }}>Uso</TableCell>
							<TableCell sx={headSx}>Plantas y siembra</TableCell>
							<TableCell sx={{ ...headSx, width: 96 }}>Duración</TableCell>
							<TableCell sx={{ ...headSx, width: 110 }}>Desde</TableCell>
							<TableCell sx={{ ...headSx, width: 110 }}>Hasta</TableCell>
							<TableCell sx={{ ...headSx, width: 180 }}>Notas</TableCell>
							<TableCell sx={{ ...headSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{covers.length === 0 && (
							<SheetGridEmptyRow colSpan={COLUMNS}>
								{isError ? 'No se pudo cargar el uso del potrero.' : 'Sin uso cargado.'}
							</SheetGridEmptyRow>
						)}
						{covers.map((cover, index) => (
							<TableRow
								key={cover.id}
								hover
							>
								<TableCell sx={indexSx}>{index + 1}</TableCell>
								<TableCell sx={{ ...cell, fontWeight: 600 }}>{cover.landUseLabel}</TableCell>
								<TableCell sx={cell}>
									{cover.forages.length === 0 && EMPTY_VALUE}
									{cover.forages.map((forage) => (
										<div key={forage.forageId}>
											{forage.name}
											{forage.sownOn && (
												<Box
													component="span"
													sx={{ color: 'text.secondary' }}
												>
													{` · siembra ${formatDate(forage.sownOn)}`}
												</Box>
											)}
										</div>
									))}
								</TableCell>
								<TableCell sx={cell}>{cover.lifeCycleLabel ?? EMPTY_VALUE}</TableCell>
								<TableCell sx={cell}>
									{cover.startedOn ? formatDate(cover.startedOn) : 'No se sabe'}
								</TableCell>
								<TableCell sx={cell}>{cover.endedOn ? formatDate(cover.endedOn) : 'Actual'}</TableCell>
								<TableCell sx={{ ...cell, color: 'text.secondary' }}>
									{cover.notes ?? EMPTY_VALUE}
								</TableCell>
								<SheetGridStatusCell>
									{canWrite && (
										<RowActionsMenu
											actions={[{ label: 'Borrar', onClick: () => setRemoving(cover) }]}
										/>
									)}
								</SheetGridStatusCell>
							</TableRow>
						))}
					</TableBody>
				</SheetGrid>
			)}
			{addingPast && (
				<RegisterCoverDialog
					past
					paddock={paddock}
					current={current}
					pastEnd={oldestStart}
					onClose={() => setAddingPast(false)}
				/>
			)}
			{removing && (
				<RemoveCoverDialog
					cover={removing}
					reopens={
						removing.isCurrent && removing.startedOn
							? (covers.find((c) => c.endedOn === removing.startedOn) ?? null)
							: null
					}
					onClose={() => setRemoving(null)}
				/>
			)}
		</HerdBatchSection>
	);
}
