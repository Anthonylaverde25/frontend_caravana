import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { Box, FormHelperText, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { headCountOf } from './externalBatchSchema';
import { ExternalBatchForm, ExternalFormSection } from './externalFormParts';
import { useTroopSexes } from './useTroopSexes';
import TroopCategoryRows from './troop/TroopCategoryRows';
import TroopGridActionsBar from './troop/TroopGridActionsBar';
import TroopWholeTroopRows from './troop/TroopWholeTroopRows';
import {
	collectTroopErrorLines,
	getBreedErrorsList,
	troopGridColumnCount,
	troopGridMinWidth
} from './troop/troopGridHelpers';
import { useTroopBreeds } from './troop/useTroopBreeds';

/**
 * Purchased troop declared in the canonical spreadsheet grid format: one primary row per category
 * line with its head count, sex, and breed/coat, plus continuation rows when a category carries
 * multiple breeds and an optional grouped block for legacy whole-troop breeds.
 */
export const ExternalTroopSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
	const { headSx } = useGridCellStyles();
	const { control, watch, formState } = form;
	const { errors } = formState;
	const { fields, append, remove } = useFieldArray({ control, name: 'categories' });
	const { data: categories = [], isLoading: categoriesLoading } = useAnimalCategories();
	const { data: breedCatalogue = [], isLoading: breedsLoading } = useBreeds();
	const troopBreeds = useTroopBreeds(form);
	const sexes = useTroopSexes(form);

	const lines = watch('categories') ?? [];
	const breedCount = (watch('breeds') ?? []).length;
	const total = headCountOf(lines);
	const wholeTroop = fields.length > 1 ? troopBreeds.of(null) : [];
	const showMixedSplit = sexes.calfIndex !== null && sexes.calfSex === 'MIXED';
	const hasMultiBreed = fields.some((_, i) => troopBreeds.of(i + 1).length > 1);
	const minWidth = troopGridMinWidth(showMixedSplit, hasMultiBreed);
	const columnCount = troopGridColumnCount(showMixedSplit, hasMultiBreed);
	const breedErrors = getBreedErrorsList(errors);
	const sexError = errors.male_count?.message ?? errors.female_count?.message;
	const errorLines = collectTroopErrorLines({
		errors,
		lineCount: fields.length,
		hasAnySelectedCategory: lines.some((line) => line.category_id != null),
		calfIndex: sexes.calfIndex,
		showMixedSplit,
		breedsOf: troopBreeds.of,
		wholeTroop
	});

	const categoryChoices = fields.map((_, index) => {
		const selected = categories.find((c) => c.id === lines[index]?.category_id);
		return {
			position: index + 1,
			label: `${index + 1} · ${selected?.name ?? 'Categoría sin elegir'}`
		};
	});

	const removeLine = (index: number) => {
		troopBreeds.removeLine(index + 1);
		remove(index);
	};

	const headCellSx = { ...headSx, whiteSpace: 'nowrap' } as const;

	return (
		<ExternalFormSection
			id="troop"
			card={false}
			title={`Tropa · ${fields.length} ${fields.length === 1 ? 'categoría' : 'categorías'}`}
			aside={
				<Typography sx={{ fontSize: '0.84rem' }}>
					<strong>
						{total} {total === 1 ? 'cabeza' : 'cabezas'}
					</strong>
					{sexes.summary && (
						<Box
							component="span"
							sx={{ color: 'text.secondary' }}
						>
							{` · ${sexes.summary}`}
						</Box>
					)}
				</Typography>
			}
		>
			<SheetGrid minWidth={minWidth}>
				<TableHead>
					<TableRow>
						<TableCell
							align="center"
							sx={{ ...headCellSx, width: 44, px: 0.5 }}
						>
							#
						</TableCell>
						<TableCell sx={{ ...headCellSx, minWidth: 164 }}>Categoría</TableCell>
						<TableCell
							align="right"
							sx={{ ...headCellSx, width: 84 }}
						>
							Cabezas
						</TableCell>
						<TableCell sx={{ ...headCellSx, width: 106 }}>Sexo</TableCell>
						{showMixedSplit && (
							<>
								<TableCell
									align="right"
									sx={{ ...headCellSx, width: 84 }}
								>
									Machos
								</TableCell>
								<TableCell
									align="right"
									sx={{ ...headCellSx, width: 84 }}
								>
									Hembras
								</TableCell>
							</>
						)}
						<TableCell
							align="center"
							sx={{ ...headCellSx, width: 48, px: 0.5 }}
						>
							Letra
						</TableCell>
						<TableCell sx={{ ...headCellSx, minWidth: 148 }}>Raza</TableCell>
						<TableCell sx={{ ...headCellSx, width: 128 }}>Pelaje</TableCell>
						{hasMultiBreed && (
							<TableCell
								align="right"
								sx={{ ...headCellSx, width: 88 }}
							>
								Cab. raza
							</TableCell>
						)}
						<TableCell sx={{ ...headCellSx, width: 48, borderRight: 0 }} />
					</TableRow>
				</TableHead>
				<TableBody>
					{fields.map((field, index) => (
						<TroopCategoryRows
							key={field.id}
							form={form}
							index={index}
							categories={categories}
							categoriesLoading={categoriesLoading}
							taken={new Set(lines.filter((_, i) => i !== index).map((line) => line.category_id))}
							breedCatalogue={breedCatalogue}
							breedsLoading={breedsLoading}
							troopBreeds={troopBreeds}
							breedErrors={breedErrors}
							sexes={sexes}
							showMixedSplit={showMixedSplit}
							hasMultiBreed={hasMultiBreed}
							sexError={sexError}
							canRemove={fields.length > 1}
							onRemove={() => removeLine(index)}
						/>
					))}
					<TroopWholeTroopRows
						items={wholeTroop}
						catalogue={breedCatalogue}
						isLoading={breedsLoading}
						troopBreeds={troopBreeds}
						breedErrors={breedErrors}
						columnCount={columnCount}
						showMixedSplit={showMixedSplit}
						showBreedHeadColumn={hasMultiBreed}
					/>
				</TableBody>
			</SheetGrid>

			<TroopGridActionsBar
				categoryChoices={categoryChoices}
				breedCount={breedCount}
				hasWholeTroopBreeds={wholeTroop.length > 0}
				showMixedSplit={showMixedSplit}
				hasMultiBreed={hasMultiBreed}
				onAddCategory={() => append({ category_id: null, head_count: null })}
				onAddBreed={(position) => troopBreeds.add(position)}
			/>

			{errorLines.length > 0 && (
				<Stack spacing={0.25}>
					{errorLines.map((message) => (
						<FormHelperText
							key={message}
							error
							sx={{ mx: 0 }}
						>
							{message}
						</FormHelperText>
					))}
				</Stack>
			)}
		</ExternalFormSection>
	);
};

export default ExternalTroopSection;
