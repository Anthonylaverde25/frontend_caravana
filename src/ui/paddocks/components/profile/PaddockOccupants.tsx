import { Box, Link, Table, TableBody, TableCell, TableFooter, TableHead, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import type { PaddockOccupancy, PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { useOriginState } from '@/hooks/useBackUrl';
import { EMPTY_VALUE, formatKg, herdBatchPath } from '@/ui/herd/utils/herdFormat';
import { lineCellSx, lineDetailSx, lineHeadSx, lineTotalSx } from './lineTableSx';
import PaddockServingRows from './PaddockServingRows';
import ProfileSection from './ProfileSection';
import TextAction from './TextAction';

/** Batches told one by one; a single one left over is told too instead of being folded. */
const MAX_SHOWN = 5;

const wideOnly = { display: { xs: 'none', sm: 'table-cell' } } as const;
const weightOf = (kg: number | null) => (kg ? formatKg(kg, 0) : 'Sin pesar');

function sexesOf({ heads, females }: PaddockOccupant): string {
	const males = heads - females;
	const parts = [
		females > 0 ? `${females} ${females === 1 ? 'hembra' : 'hembras'}` : null,
		males > 0 ? `${males} ${males === 1 ? 'macho' : 'machos'}` : null
	].filter(Boolean);

	return parts.join(' y ') || 'Sin animales';
}

/** "12 días", or "12 a 15 días" across several batches. */
function daysRange(batches: PaddockOccupant[]): string {
	const days = batches.map((b) => b.days).filter((d): d is number => d !== null);

	if (days.length === 0) return EMPTY_VALUE;

	const [min, max] = [Math.min(...days), Math.max(...days)];

	return min === max ? sinceLabel(min) : `${min} a ${daysLabel(max)}`;
}

interface PaddockOccupantsProps {
	paddock: PaddockOccupancy;
	canStartService: boolean;
	/** Null without permission. */
	onMove: ((batch: PaddockOccupant) => void) | null;
	onShowAll: () => void;
}

/** «Quiénes están»: the largest batches of the paddock and the bulls in service, adding up to its heads. */
export default function PaddockOccupants({ paddock, canStartService, onMove, onShowAll }: PaddockOccupantsProps) {
	const origin = useOriginState();
	const sorted = [...paddock.batches].sort((a, b) => b.heads - a.heads);
	const shown = sorted.length <= MAX_SHOWN + 1 ? sorted : sorted.slice(0, MAX_SHOWN);
	const rest = sorted.slice(shown.length);
	const restKg = rest.reduce((sum, b) => sum + (b.totalKg ?? 0), 0);
	const figure = (value: string | number, sx: object = lineCellSx) => (
		<TableCell
			align="right"
			sx={{ ...sx, whiteSpace: 'nowrap', ...(value === 'Sin pesar' && { color: 'text.secondary' }) }}
		>
			{value}
		</TableCell>
	);

	return (
		<ProfileSection
			flush
			title="Quiénes están"
			actions={<TextAction onClick={onShowAll}>Ver los lotes</TextAction>}
		>
			<ResponsiveTableContainer phoneLayout="scroll">
				<Table>
					<TableHead>
						<TableRow>
							<TableCell sx={lineHeadSx}>Lote</TableCell>
							<TableCell
								align="right"
								sx={{ ...lineHeadSx, width: { xs: 64, sm: 90 } }}
							>
								Cabezas
							</TableCell>
							<TableCell
								align="right"
								sx={{ ...lineHeadSx, width: { xs: 92, sm: 120 } }}
							>
								Kilos
							</TableCell>
							<TableCell
								align="right"
								sx={{ ...lineHeadSx, ...wideOnly, width: 130 }}
							>
								En el potrero
							</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: { xs: 60, sm: 96 } }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{shown.map((batch) => (
							<TableRow
								key={batch.id}
								hover
							>
								<TableCell sx={lineCellSx}>
									<Link
										component={RouterLink}
										to={herdBatchPath(batch.id)}
										state={origin}
										underline="hover"
										sx={{ fontWeight: 600 }}
									>
										{batch.name}
									</Link>
									<Box
										component="span"
										sx={lineDetailSx}
									>
										{sexesOf(batch)}
									</Box>
								</TableCell>
								{figure(batch.heads)}
								{figure(batch.heads === 0 ? EMPTY_VALUE : weightOf(batch.totalKg))}
								{figure(batch.days === null ? EMPTY_VALUE : sinceLabel(batch.days), {
									...lineCellSx,
									...wideOnly
								})}
								<TableCell
									align="right"
									sx={lineCellSx}
								>
									{onMove && <TextAction onClick={() => onMove(batch)}>Mover</TextAction>}
								</TableCell>
							</TableRow>
						))}
						{rest.length > 0 && (
							<TableRow>
								<TableCell sx={lineCellSx}>
									<TextAction onClick={onShowAll}>{`Ver los otros ${rest.length} lotes`}</TextAction>
								</TableCell>
								{figure(rest.reduce((sum, b) => sum + b.heads, 0))}
								{figure(weightOf(restKg))}
								{figure(daysRange(rest), { ...lineCellSx, ...wideOnly })}
								<TableCell sx={lineCellSx} />
							</TableRow>
						)}
						<PaddockServingRows
							paddock={paddock}
							canStartService={canStartService}
							wideOnly={wideOnly}
						/>
					</TableBody>
					<TableFooter>
						<TableRow>
							<TableCell sx={lineTotalSx}>Total</TableCell>
							{figure(paddock.heads, lineTotalSx)}
							{figure(weightOf(paddock.totalKg), lineTotalSx)}
							<TableCell sx={{ ...lineTotalSx, ...wideOnly }} />
							<TableCell sx={lineTotalSx} />
						</TableRow>
					</TableFooter>
				</Table>
			</ResponsiveTableContainer>
		</ProfileSection>
	);
}
