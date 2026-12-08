import { Box, IconButton, TableCell, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';

/** Header of "Otros imp.", with the button that hides the column again. */
export default function OtherTaxesHeadCell({ onHide }: { onHide?: () => void }) {
	const { headSx } = useGridCellStyles();

	return (
		<TableCell
			sx={{
				...headSx,
				width: 110,
				p: 0,
				px: 1,
				whiteSpace: 'nowrap',
				verticalAlign: 'middle',
				boxSizing: 'border-box'
			}}
			align="right"
		>
			<Box
				sx={{
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					gap: 0.5,
					whiteSpace: 'nowrap',
					height: '100%'
				}}
			>
				<Typography
					component="span"
					sx={{ fontSize: '0.74rem', fontWeight: 700, color: 'inherit', whiteSpace: 'nowrap', lineHeight: 1 }}
				>
					Otros imp.
				</Typography>
				{onHide && (
					<Tooltip title="Ocultar columna de otros importes">
						<IconButton
							size="small"
							aria-label="Ocultar columna de otros importes"
							onClick={onHide}
							sx={{
								width: 18,
								height: 18,
								p: 0,
								color: 'text.secondary',
								borderRadius: '4px',
								transition: 'all 0.15s ease',
								'&:hover': {
									color: 'error.main',
									bgcolor: (theme) => alpha(theme.palette.error.main, 0.1)
								}
							}}
						>
							<FuseSvgIcon size={12}>heroicons-outline:x-mark</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				)}
			</Box>
		</TableCell>
	);
}
