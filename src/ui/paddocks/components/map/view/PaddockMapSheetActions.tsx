import { Box, Button, IconButton } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import PaddockHeaderMenu, { type PaddockHeaderMenuItem } from '../../occupancy/PaddockHeaderMenu';

export interface PaddockMapSheetActionsProps {
	/** «Agregar lote»: the ways a batch gets into this paddock. */
	addItems: PaddockHeaderMenuItem[];
	/** The rest of what is done to the paddock as a whole. */
	moreItems: PaddockHeaderMenuItem[];
	/** Null with no batch inside, or when the user may not move them. */
	onRotate: (() => void) | null;
	onOpenProfile: () => void;
}

const buttonSx = {
	minHeight: 44,
	borderRadius: '8px',
	textTransform: 'none',
	fontWeight: 600,
	boxShadow: 'none',
	whiteSpace: 'nowrap'
} as const;

const outlinedSx = { ...buttonSx, px: 1.5, borderColor: 'divider' } as const;

/** The buttons under the sheet, the same as in the header of the paddock page. */
export default function PaddockMapSheetActions(props: PaddockMapSheetActionsProps) {
	const { addItems, moreItems, onRotate, onOpenProfile } = props;

	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: 3, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
			<PaddockHeaderMenu
				label="Agregar lote"
				icon="heroicons-outline:plus"
				items={addItems}
				renderTrigger={(trigger) => (
					<Button
						{...trigger}
						variant="contained"
						sx={{ ...buttonSx, flex: 1, bgcolor: 'primary.main' }}
					>
						Agregar lote
					</Button>
				)}
			/>
			{onRotate && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onRotate}
					sx={outlinedSx}
				>
					Rotar
				</Button>
			)}
			<Button
				variant="outlined"
				color="inherit"
				onClick={onOpenProfile}
				sx={{ ...outlinedSx, flex: addItems.length === 0 ? 1 : '0 0 auto' }}
			>
				Ver perfil
			</Button>
			<PaddockHeaderMenu
				label="Más acciones del potrero"
				icon="heroicons-outline:ellipsis-vertical"
				items={moreItems}
				renderTrigger={(trigger) => (
					<IconButton
						{...trigger}
						aria-label="Más acciones del potrero"
						sx={{
							width: 44,
							height: 44,
							// The theme caps icon buttons at 36 px.
							maxHeight: 44,
							borderRadius: '8px',
							border: 1,
							borderColor: 'divider',
							color: 'text.secondary'
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
					</IconButton>
				)}
			/>
		</Box>
	);
}
