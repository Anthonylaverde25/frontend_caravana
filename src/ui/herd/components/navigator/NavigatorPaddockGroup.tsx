import { Box, ButtonBase, Collapse, IconButton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface NavigatorPaddockGroupProps {
	name: string;
	meta: string;
	heads: number;
	expanded: boolean;
	selected: boolean;
	onToggle: () => void;
	onSelect: () => void;
	children: React.ReactNode;
}

/**
 * A paddock in the side list: its header is itself selectable (the paddock sheet, where «Soltar
 * toros» and «Rotar» live), and the chevron folds its batches.
 */
export function NavigatorPaddockGroup({
	name,
	meta,
	heads,
	expanded,
	selected,
	onToggle,
	onSelect,
	children
}: NavigatorPaddockGroupProps) {
	return (
		<Box sx={{ py: 0.75 }}>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'flex-start',
					mx: 1,
					borderRadius: '6px',
					bgcolor: (theme) => (selected ? alpha(theme.palette.primary.main, 0.1) : 'transparent')
				}}
			>
				<IconButton
					size="small"
					aria-label={expanded ? `Plegar ${name}` : `Desplegar ${name}`}
					aria-expanded={expanded}
					onClick={onToggle}
					sx={{ mt: 0.5, width: 26, height: 26, color: 'text.secondary' }}
				>
					<FuseSvgIcon size={14}>
						{expanded ? 'heroicons-outline:chevron-down' : 'heroicons-outline:chevron-right'}
					</FuseSvgIcon>
				</IconButton>
				<ButtonBase
					onClick={onSelect}
					aria-current={selected ? 'true' : undefined}
					sx={{
						flex: 1,
						minWidth: 0,
						display: 'block',
						textAlign: 'left',
						py: 0.75,
						pr: 1,
						borderRadius: '6px'
					}}
				>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
						<Typography
							noWrap
							sx={{
								flex: 1,
								minWidth: 0,
								fontSize: '0.82rem',
								fontWeight: 700,
								color: selected ? 'primary.main' : 'text.primary'
							}}
						>
							{name}
						</Typography>
						<Typography
							sx={{ fontSize: '0.75rem', fontWeight: 700 }}
						>{`${heads.toLocaleString('es-AR')} cab.`}</Typography>
					</Box>
					<Typography
						noWrap
						sx={{ fontSize: '0.72rem', color: 'text.secondary' }}
					>
						{meta}
					</Typography>
				</ButtonBase>
			</Box>
			<Collapse
				in={expanded}
				timeout="auto"
			>
				{children}
			</Collapse>
		</Box>
	);
}

export default NavigatorPaddockGroup;
