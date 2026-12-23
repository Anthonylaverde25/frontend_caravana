import { useState } from 'react';
import { Box, Skeleton, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { coverLabel, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import { lineCellSx, lineHeadSx } from './lineTableSx';
import PaddockLandSection, { LandEmpty, LandTable } from './PaddockLandSection';
import TextAction from './TextAction';
import RegisterCoverDialog from '../cover/RegisterCoverDialog';
import RemoveCoverDialog from '../cover/RemoveCoverDialog';

interface PaddockLandUseSectionProps {
	paddock: { id: number; name: string };
	canWrite: boolean;
	/** Opens «Registrar uso»; the page owns it because the side sheet opens it too. */
	onRegister: () => void;
}

/** "Uso del suelo": what the paddock was used for over time and its plants, newest first. */
export default function PaddockLandUseSection({ paddock, canWrite, onRegister }: PaddockLandUseSectionProps) {
	const { data: covers = [], isLoading, isError } = usePaddockCovers(paddock.id);
	const [addingPast, setAddingPast] = useState(false);
	const [removing, setRemoving] = useState<PaddockCover | null>(null);
	const current = covers.find((c) => c.isCurrent) ?? null;
	const oldestStart = covers[covers.length - 1]?.startedOn ?? null;

	return (
		<PaddockLandSection
			title="Uso del suelo"
			summary={current && `${coverLabel(current)}, ${sinceText(current)}`}
			actions={
				canWrite && (
					<>
						{oldestStart && (
							<TextAction onClick={() => setAddingPast(true)}>Cargar uso anterior</TextAction>
						)}
						<TextAction onClick={onRegister}>Registrar uso</TextAction>
					</>
				)
			}
		>
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={200}
				/>
			) : covers.length === 0 ? (
				<LandEmpty>{isError ? 'No se pudo cargar el uso del potrero.' : 'Sin uso cargado.'}</LandEmpty>
			) : (
				<LandTable minWidth={660}>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...lineHeadSx, width: 180 }}>Uso</TableCell>
							<TableCell sx={lineHeadSx}>Plantas y siembra</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 96 }}>Duración</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 110 }}>Desde</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 110 }}>Hasta</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 180 }}>Notas</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{covers.map((cover) => (
							<TableRow key={cover.id}>
								<TableCell sx={{ ...lineCellSx, fontWeight: 600 }}>{cover.landUseLabel}</TableCell>
								<TableCell sx={lineCellSx}>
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
								<TableCell sx={lineCellSx}>{cover.lifeCycleLabel ?? EMPTY_VALUE}</TableCell>
								<TableCell sx={lineCellSx}>
									{cover.startedOn ? formatDate(cover.startedOn) : 'No se sabe'}
								</TableCell>
								<TableCell sx={lineCellSx}>
									{cover.endedOn ? formatDate(cover.endedOn) : 'Actual'}
								</TableCell>
								<TableCell sx={{ ...lineCellSx, color: 'text.secondary' }}>
									{cover.notes ?? EMPTY_VALUE}
								</TableCell>
								<TableCell
									sx={{ ...lineCellSx, py: 0.75 }}
									align="right"
								>
									{canWrite && (
										<RowActionsMenu
											actions={[{ label: 'Borrar', onClick: () => setRemoving(cover) }]}
										/>
									)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</LandTable>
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
		</PaddockLandSection>
	);
}
