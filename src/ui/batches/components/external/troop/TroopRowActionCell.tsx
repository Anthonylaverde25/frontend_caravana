import React, { useState } from 'react';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface TroopRowActionCellProps {
	error?: string;
	warning?: string;
	canRemoveCategory: boolean;
	/** True when the category has >1 breed and a first breed slot exists to remove individually. */
	hasMultipleBreeds: boolean;
	firstBreedLetter?: string;
	onRemoveCategory: () => void;
	onRemoveFirstBreed?: () => void;
}

/**
 * Last column (`SheetGridStatusCell`) for a primary category row. Shows validation status icons
 * alongside the appropriate removal control: direct trash, direct breed removal, or a 2-item menu
 * when both the category and its first breed can be removed independently.
 */
export const TroopRowActionCell: React.FC<TroopRowActionCellProps> = ({
	error,
	warning,
	canRemoveCategory,
	hasMultipleBreeds,
	firstBreedLetter = '',
	onRemoveCategory,
	onRemoveFirstBreed
}) => {
	const { theme } = useGridCellStyles();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

	const renderAction = () => {
		if (!hasMultipleBreeds || !onRemoveFirstBreed) {
			return (
				<Tooltip title={canRemoveCategory ? 'Quitar categoría' : 'La tropa tiene al menos una categoría'}>
					<span>
						<IconButton
							size="small"
							disabled={!canRemoveCategory}
							onClick={onRemoveCategory}
							aria-label="Quitar categoría"
							sx={{ color: 'text.disabled', '&:hover': { color: theme.palette.error.main } }}
						>
							<FuseSvgIcon size={15}>heroicons-outline:trash</FuseSvgIcon>
						</IconButton>
					</span>
				</Tooltip>
			);
		}

		if (!canRemoveCategory) {
			return (
				<Tooltip title={`Quitar raza ${firstBreedLetter}`}>
					<IconButton
						size="small"
						onClick={onRemoveFirstBreed}
						aria-label={`Quitar raza ${firstBreedLetter}`}
						sx={{ color: 'text.disabled', '&:hover': { color: theme.palette.error.main } }}
					>
						<FuseSvgIcon size={15}>heroicons-outline:x-mark</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			);
		}

		return (
			<>
				<Tooltip title="Quitar raza o categoría">
					<IconButton
						size="small"
						onClick={(e) => setMenuAnchor(e.currentTarget)}
						aria-label="Quitar raza o categoría"
						aria-haspopup="menu"
						sx={{ color: 'text.secondary' }}
					>
						<FuseSvgIcon size={16}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<Menu
					anchorEl={menuAnchor}
					open={Boolean(menuAnchor)}
					onClose={() => setMenuAnchor(null)}
				>
					<MenuItem
						onClick={() => {
							setMenuAnchor(null);
							onRemoveFirstBreed();
						}}
					>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText>{`Quitar raza ${firstBreedLetter}`}</ListItemText>
					</MenuItem>
					<MenuItem
						onClick={() => {
							setMenuAnchor(null);
							onRemoveCategory();
						}}
						sx={{ color: 'error.main' }}
					>
						<ListItemIcon sx={{ color: 'error.main' }}>
							<FuseSvgIcon size={16}>heroicons-outline:trash</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText>Quitar categoría</ListItemText>
					</MenuItem>
				</Menu>
			</>
		);
	};

	return (
		<SheetGridStatusCell
			error={error}
			warning={warning}
			keepChildren
		>
			{renderAction()}
		</SheetGridStatusCell>
	);
};

export default TroopRowActionCell;
