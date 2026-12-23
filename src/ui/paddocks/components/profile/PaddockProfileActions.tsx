import { Button, IconButton } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import PaddockHeaderMenu, { type PaddockHeaderMenuItem } from '../occupancy/PaddockHeaderMenu';

interface PaddockProfileActionsProps {
	addItems: PaddockHeaderMenuItem[];
	paddockItems: PaddockHeaderMenuItem[];
	/** Null when there is no batch, the user may not, or the page already offers it below. */
	onRotate: (() => void) | null;
	/** Null when there is nothing to serve, a service already runs, or the user may not. */
	onReleaseBulls: (() => void) | null;
}

const buttonSx = { borderRadius: '6px', textTransform: 'none', boxShadow: 'none' } as const;

const outlinedSx = { ...buttonSx, borderColor: 'divider', fontWeight: 600 } as const;

/** Header of the paddock page: the whole-paddock menu, «Soltar toros», «Rotar» and the main action. */
export default function PaddockProfileActions(props: PaddockProfileActionsProps) {
	const { addItems, paddockItems, onRotate, onReleaseBulls } = props;

	return (
		<>
			<PaddockHeaderMenu
				label="Más acciones del potrero"
				icon="heroicons-outline:ellipsis-vertical"
				items={paddockItems}
				renderTrigger={(trigger) => (
					<IconButton
						{...trigger}
						aria-label="Más acciones del potrero"
						sx={{
							width: 36,
							height: 36,
							borderRadius: '6px',
							border: 1,
							borderColor: 'divider',
							color: 'text.secondary'
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
					</IconButton>
				)}
			/>
			{onReleaseBulls && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onReleaseBulls}
					sx={outlinedSx}
				>
					Soltar toros
				</Button>
			)}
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
			<PaddockHeaderMenu
				label="Agregar lote"
				icon="heroicons-outline:plus"
				items={addItems}
				renderTrigger={(trigger) => (
					<Button
						{...trigger}
						variant="contained"
						sx={{ ...buttonSx, bgcolor: 'primary.main', px: 2.5, fontWeight: 700 }}
					>
						Agregar lote
					</Button>
				)}
			/>
		</>
	);
}
