import type { ReactNode } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface DrawerListProps {
	title: string;
	/** What the figures on the right are. */
	unit?: string;
	/** Told in place of the rows when there are none. */
	empty?: string;
	children?: ReactNode;
}

/** A titled list of the sheet; a line parts it from what comes before. */
export function DrawerList({ title, unit, empty, children }: DrawerListProps) {
	return (
		<Box
			component="section"
			aria-label={title}
			sx={{ '* + &': { mt: 1, pt: 1.5, borderTop: 1, borderColor: 'divider' } }}
		>
			<Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
				<Typography
					component="h3"
					sx={{ fontSize: 'data', fontWeight: 600 }}
				>
					{title}
				</Typography>
				{unit && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{unit}</Typography>}
			</Box>
			{empty ? (
				<Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>{empty}</Typography>
			) : (
				children
			)}
		</Box>
	);
}

interface DrawerRowProps {
	name: string;
	detail?: string;
	value?: string;
	valueDetail?: string;
	/** Its part of the whole, from 0 to 1, drawn as a bar under the name. */
	share?: number;
	/** Opens the record of the row. */
	onClick?: () => void;
	action?: ReactNode;
}

/** One line of a list: what it is on the left, its figure on the right. */
export function DrawerRow({ name, detail, value, valueDetail, share, onClick, action }: DrawerRowProps) {
	const body = (
		<>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<Typography sx={{ fontSize: 'data', overflowWrap: 'anywhere' }}>{name}</Typography>
				{detail && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{detail}</Typography>}
				{share !== undefined && (
					<Box
						sx={{
							mt: 0.75,
							height: 4,
							borderRadius: '2px',
							bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
							overflow: 'hidden'
						}}
					>
						<Box
							sx={{
								height: 4,
								borderRadius: '2px',
								width: `${Math.min(100, Math.max(0, share * 100))}%`,
								bgcolor: (theme) => alpha(theme.palette.primary.main, 0.7)
							}}
						/>
					</Box>
				)}
			</Box>
			{value && (
				<Box sx={{ minWidth: 48, flexShrink: 0, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
					<Typography sx={{ fontSize: 'data', fontWeight: 500 }}>{value}</Typography>
					{valueDetail && (
						<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{valueDetail}</Typography>
					)}
				</Box>
			)}
		</>
	);
	const rowSx = { display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0, minHeight: 52, py: 1 };

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
			{onClick ? (
				<ButtonBase
					onClick={onClick}
					sx={{
						...rowSx,
						mx: -1.5,
						px: 1.5,
						borderRadius: '8px',
						textAlign: 'left',
						'&:hover': { bgcolor: 'action.hover' }
					}}
				>
					{body}
				</ButtonBase>
			) : (
				<Box sx={rowSx}>{body}</Box>
			)}
			{action}
		</Box>
	);
}
