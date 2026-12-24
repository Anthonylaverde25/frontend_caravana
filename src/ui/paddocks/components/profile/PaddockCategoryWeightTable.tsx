import { Box, Table, TableBody, TableCell, TableFooter, TableHead, TableRow } from '@mui/material';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { categoryTitle, sexBreakdown } from '@/core/batches/domain/rules/categorySexes';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { lineCellSx, lineDetailSx, lineHeadSx, lineTotalSx } from './lineTableSx';
import { weighedHeads } from './paddockProfileModel';
import ProfileSection from './ProfileSection';

const number = (value: number | null, digits = 0) =>
	value ? value.toLocaleString('es-AR', { maximumFractionDigits: digits }) : EMPTY_VALUE;

/** The average is of the weighed ones: told when some are missing. */
const weighedText = (weighed: number, heads: number) =>
	weighed === 0 ? 'Sin pesar' : `${weighed} de ${heads} pesadas`;

const SEX_NAME = { M: ['macho', 'machos'], H: ['hembra', 'hembras'] } as const;

/** «Peso por categoría»: never one average for all, a cow's weight says nothing about the calf beside her. */
export default function PaddockCategoryWeightTable({ paddock }: { paddock: PaddockOccupancy }) {
	const { heads, weighed } = weighedHeads(paddock);
	const figures = (values: (string | number)[], sx: object) =>
		values.map((value, index) => (
			<TableCell
				key={index}
				align="right"
				sx={sx}
			>
				{value}
			</TableCell>
		));

	return (
		<ProfileSection
			flush
			title="Peso por categoría"
		>
			<ResponsiveTableContainer phoneLayout="scroll">
				<Table>
					<TableHead>
						<TableRow>
							<TableCell sx={lineHeadSx}>Categoría</TableCell>
							{['Cab.', 'kg/cab.', 'Total kg'].map((label) => (
								<TableCell
									key={label}
									align="right"
									sx={{ ...lineHeadSx, whiteSpace: 'nowrap' }}
								>
									{label}
								</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{paddock.categoryWeights.map((category) => {
							const sexes = sexBreakdown(category);

							return (
								<TableRow key={category.categoryId ?? 'none'}>
									<TableCell sx={lineCellSx}>
										{categoryTitle(category)}
										{category.weighed < category.heads && (
											<Box
												component="span"
												sx={lineDetailSx}
											>
												{weighedText(category.weighed, category.heads)}
											</Box>
										)}
										{sexes.map((part) => (
											<Box
												key={part.sex}
												component="span"
												sx={lineDetailSx}
											>
												{`${part.heads} ${SEX_NAME[part.sex][part.heads === 1 ? 0 : 1]}${
													part.averageKg ? `, ${number(part.averageKg, 1)} kg` : ''
												}`}
											</Box>
										))}
									</TableCell>
									{figures(
										[category.heads, number(category.averageKg, 1), number(category.totalKg)],
										lineCellSx
									)}
								</TableRow>
							);
						})}
					</TableBody>
					{paddock.categoryWeights.length > 1 && (
						<TableFooter>
							<TableRow>
								<TableCell sx={lineTotalSx}>
									Total
									{weighed < heads && (
										<Box
											component="span"
											sx={lineDetailSx}
										>
											{weighedText(weighed, heads)}
										</Box>
									)}
								</TableCell>
								{figures([heads, EMPTY_VALUE, number(paddock.totalKg)], lineTotalSx)}
							</TableRow>
						</TableFooter>
					)}
				</Table>
			</ResponsiveTableContainer>
		</ProfileSection>
	);
}
