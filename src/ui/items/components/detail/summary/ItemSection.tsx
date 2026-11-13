import React from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ItemSectionProps {
	title: string;
	actions?: React.ReactNode;
	children?: React.ReactNode;
	dense?: boolean;
}

/**
 * Hairline-separated section of the item sheet (mirrors PartnerSection), with no surrounding card.
 */
export function ItemSection({ title, actions, children, dense = false }: ItemSectionProps) {
	return (
		<Box
			component="section"
			sx={{
				px: { xs: 2.5, md: 3.5 },
				py: dense ? 1.75 : 2.5,
				display: 'flex',
				flexDirection: 'column',
				gap: 1.75,
				minWidth: 0
			}}
		>
			<Stack direction="row" alignItems="center" flexWrap="wrap" columnGap={2.25} rowGap={1}>
				<Typography component="h2" sx={{ flex: '1 1 auto', fontSize: '0.95rem', fontWeight: 700, color: 'text.primary' }}>
					{title}
				</Typography>
				{actions}
			</Stack>
			{children}
		</Box>
	);
}

interface ItemSectionActionProps {
	label: string;
	onClick: () => void;
	icon?: 'plus' | 'edit' | null;
	disabled?: boolean;
}

/** Inline text action placed on a section header line. */
export function ItemSectionAction({ label, onClick, icon = 'plus', disabled = false }: ItemSectionActionProps) {
	const iconName = icon === 'edit' ? 'heroicons-outline:pencil-square' : 'heroicons-outline:plus';

	return (
		<Button
			variant="text"
			size="small"
			disabled={disabled}
			onClick={onClick}
			startIcon={icon ? <FuseSvgIcon size={16}>{iconName}</FuseSvgIcon> : undefined}
			sx={{
				p: 0,
				minWidth: 0,
				fontWeight: 600,
				textTransform: 'none',
				'&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
			}}
		>
			{label}
		</Button>
	);
}

export default ItemSection;

