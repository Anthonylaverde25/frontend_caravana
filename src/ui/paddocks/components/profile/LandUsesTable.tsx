import { useState } from 'react';
import { Box, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import { coverTitle, sowingText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { daysLabel, daysSince, formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import CorrectPlantsDialog from '../cover/CorrectPlantsDialog';
import RemoveCoverDialog from '../cover/RemoveCoverDialog';
import { lastRowSx, lineCellSx, lineDetailSx, lineHeadSx } from './lineTableSx';

const wideOnly = { display: { xs: 'none', sm: 'table-cell' } } as const;

function lasted({ startedOn, endedOn }: PaddockCover): string {
	if (!startedOn) return EMPTY_VALUE;

	return daysLabel(daysSince(startedOn) - (endedOn ? daysSince(endedOn) : 0));
}

interface LandUsesTableProps {
	/** What is shown, newest first. */
	covers: PaddockCover[];
	/** Every use on record: taking out the current one reopens the one before. */
	all: PaddockCover[];
	canWrite: boolean;
}

/** What the paddock was used for, a line each, the current one first. */
export default function LandUsesTable({ covers, all, canWrite }: LandUsesTableProps) {
	const [correcting, setCorrecting] = useState<PaddockCover | null>(null);
	const [removing, setRemoving] = useState<PaddockCover | null>(null);

	return (
		<>
			<ResponsiveTableContainer phoneLayout="scroll">
				<Table aria-label="Usos del suelo">
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...lineHeadSx, width: { xs: 112, sm: '14%' } }}>Desde</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: { xs: 96, sm: '15%' } }}>Hasta</TableCell>
							<TableCell sx={lineHeadSx}>Qué tuvo</TableCell>
							<TableCell sx={{ ...lineHeadSx, ...wideOnly, width: '26%' }}>Para qué</TableCell>
							<TableCell sx={{ ...lineHeadSx, ...wideOnly, width: '12%' }}>Duración</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 56 }} />
						</TableRow>
					</TableHead>
					<TableBody sx={lastRowSx}>
						{covers.map((cover) => {
							const detail = [sowingText(cover), cover.notes].filter(Boolean).join('. ');

							return (
								<TableRow
									key={cover.id}
									hover
								>
									<TableCell sx={lineCellSx}>
										{cover.startedOn ? formatDate(cover.startedOn) : 'Sin fecha'}
									</TableCell>
									<TableCell sx={lineCellSx}>
										{cover.isCurrent ? 'Actual' : formatDate(cover.endedOn)}
									</TableCell>
									<TableCell sx={lineCellSx}>
										<Box sx={{ fontWeight: 600 }}>{coverTitle(cover)}</Box>
										{detail && (
											<Box
												component="span"
												sx={lineDetailSx}
											>
												{detail}
											</Box>
										)}
									</TableCell>
									<TableCell sx={{ ...lineCellSx, ...wideOnly }}>
										{[cover.landUseLabel, cover.lifeCycleLabel?.toLocaleLowerCase('es')]
											.filter(Boolean)
											.join(', ')}
									</TableCell>
									<TableCell sx={{ ...lineCellSx, ...wideOnly }}>{lasted(cover)}</TableCell>
									<TableCell
										align="right"
										sx={{ ...lineCellSx, py: 0.75 }}
									>
										{canWrite && (
											<RowActionsMenu
												actions={[
													...(cover.isCurrent
														? [
																{
																	label: 'Corregir plantas',
																	onClick: () => setCorrecting(cover)
																}
															]
														: []),
													{ label: 'Borrar', onClick: () => setRemoving(cover) }
												]}
											/>
										)}
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</ResponsiveTableContainer>
			{correcting && (
				<CorrectPlantsDialog
					cover={correcting}
					onClose={() => setCorrecting(null)}
				/>
			)}
			{removing && (
				<RemoveCoverDialog
					cover={removing}
					reopens={
						removing.isCurrent && removing.startedOn
							? (all.find((c) => c.endedOn === removing.startedOn) ?? null)
							: null
					}
					onClose={() => setRemoving(null)}
				/>
			)}
		</>
	);
}
