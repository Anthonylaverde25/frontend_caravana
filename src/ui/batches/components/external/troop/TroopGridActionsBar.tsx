import React, { useState } from 'react';
import { Button, Menu, MenuItem, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { MAX_BREEDS, MAX_CATEGORIES } from './troopGridHelpers';

interface CategoryChoice {
	position: number;
	label: string;
}

interface TroopGridActionsBarProps {
	categoryChoices: CategoryChoice[];
	breedCount: number;
	/** True when legacy whole-troop breeds exist, so adding a category will not auto-create an extra breed slot. */
	hasWholeTroopBreeds: boolean;
	showMixedSplit: boolean;
	hasMultiBreed: boolean;
	onAddCategory: () => void;
	onAddBreed: (position: number) => void;
}

/**
 * Footer action bar below the troop spreadsheet: adds a new category line, adds another breed
 * (one click with a single category, category menu with several), and shows contextual hints.
 */
export const TroopGridActionsBar: React.FC<TroopGridActionsBarProps> = ({
	categoryChoices,
	breedCount,
	hasWholeTroopBreeds,
	showMixedSplit,
	hasMultiBreed,
	onAddCategory,
	onAddBreed
}) => {
	const [breedMenuAnchor, setBreedMenuAnchor] = useState<HTMLElement | null>(null);
	const lineCount = categoryChoices.length;
	const maxCategoriesReached = lineCount >= MAX_CATEGORIES;
	const maxBreedsReached = breedCount >= MAX_BREEDS;
	const blockedByBreedCap = !hasWholeTroopBreeds && maxBreedsReached;
	const addCategoryDisabled = maxCategoriesReached || blockedByBreedCap;
	const addCategoryTooltip = maxCategoriesReached
		? `Máximo ${MAX_CATEGORIES} categorías por tropa`
		: blockedByBreedCap
			? `Máximo ${MAX_BREEDS} razas por tropa`
			: '';

	const handleAddBreedClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		if (lineCount <= 1) {
			onAddBreed(1);
			return;
		}

		setBreedMenuAnchor(event.currentTarget);
	};

	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={1}
			alignItems={{ xs: 'flex-start', sm: 'center' }}
			justifyContent="space-between"
		>
			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				flexWrap="wrap"
				useFlexGap
			>
				<Tooltip title={addCategoryTooltip}>
					<span>
						<Button
							size="small"
							disabled={addCategoryDisabled}
							onClick={onAddCategory}
							startIcon={<FuseSvgIcon size={15}>heroicons-outline:plus</FuseSvgIcon>}
							sx={{
								textTransform: 'none',
								fontWeight: 600,
								fontSize: '0.8125rem',
								bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
								color: 'primary.main',
								borderRadius: '6px',
								px: 1.5,
								py: 0.5,
								'&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.16) }
							}}
						>
							Agregar categoría
						</Button>
					</span>
				</Tooltip>

				<Tooltip title={maxBreedsReached ? `Máximo ${MAX_BREEDS} razas por tropa` : ''}>
					<span>
						<Button
							size="small"
							variant="outlined"
							disabled={maxBreedsReached}
							onClick={handleAddBreedClick}
							startIcon={<FuseSvgIcon size={15}>heroicons-outline:plus</FuseSvgIcon>}
							endIcon={
								lineCount > 1 ? (
									<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>
								) : undefined
							}
							aria-haspopup={lineCount > 1 ? 'menu' : undefined}
							sx={{
								textTransform: 'none',
								fontWeight: 600,
								fontSize: '0.8125rem',
								borderColor: 'divider',
								color: 'text.primary',
								borderRadius: '6px',
								px: 1.5,
								py: 0.5,
								'&:hover': { borderColor: 'text.secondary', bgcolor: 'action.hover' }
							}}
						>
							Otra raza
						</Button>
					</span>
				</Tooltip>

				<Menu
					anchorEl={breedMenuAnchor}
					open={Boolean(breedMenuAnchor)}
					onClose={() => setBreedMenuAnchor(null)}
				>
					{categoryChoices.map((choice) => (
						<MenuItem
							key={choice.position}
							onClick={() => {
								setBreedMenuAnchor(null);
								onAddBreed(choice.position);
							}}
						>
							{choice.label}
						</MenuItem>
					))}
				</Menu>
			</Stack>

			{(showMixedSplit || hasMultiBreed) && (
				<Stack
					spacing={0.25}
					sx={{ textAlign: { xs: 'left', sm: 'right' } }}
				>
					{showMixedSplit && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Terneros mixtos: Machos y Hembras son opcionales; si quedan vacíos se anotan al recibir.
						</Typography>
					)}
					{hasMultiBreed && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Cabezas por raza opcionales: si las cargás, deben sumar las cabezas de la categoría.
						</Typography>
					)}
				</Stack>
			)}
		</Stack>
	);
};

export default TroopGridActionsBar;
