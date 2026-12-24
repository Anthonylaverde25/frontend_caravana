import { Box, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export interface CaravanTagLinkProps {
	label: string;
	subtitle?: string;
	tooltip?: string;
	onClick: () => void;
	icon?: string;
}

/**
 * Clickable caravan identifier badge with icon badge, monospace tag, action subtitle,
 * and unified blue hover/focus-visible highlight.
 */
export function CaravanTagLink({
	label,
	subtitle = 'Ver detalle →',
	tooltip = 'Ver detalle de la caravana',
	onClick,
	icon = 'heroicons-outline:identification'
}: CaravanTagLinkProps) {

	const content = (
		<Box
			component="button"
			type="button"
			onClick={onClick}
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 1,
				cursor: 'pointer',
				border: 0,
				bgcolor: 'transparent',
				textAlign: 'left',
				font: 'inherit',
				outline: 'none',
				borderRadius: '6px',
				p: 0.5,
				mx: -0.5,
				whiteSpace: 'nowrap',
				'&:hover, &:focus-visible': {
					bgcolor: 'primary.soft',
					'& .caravan-tag-text': {
						color: 'primary.main',
						textDecoration: 'underline'
					}
				},
				transition: 'all 0.15s ease'
			}}
		>
			<Box
				sx={{
					p: 0.5,
					borderRadius: '6px',
					bgcolor: 'action.hover',
					color: 'primary.main',
					display: 'flex',
					flexShrink: 0
				}}
			>
				<FuseSvgIcon size={16}>{icon}</FuseSvgIcon>
			</Box>
			<Box>
				<Typography
					className="caravan-tag-text"
					variant="body2"
					sx={{
						fontWeight: 600,
						fontVariantNumeric: 'tabular-nums',
						lineHeight: 1.2,
						color: 'text.primary'
					}}
				>
					{label}
				</Typography>
				{subtitle && (
					<Typography
						variant="caption"
						sx={{ color: 'text.secondary', fontSize: 'min', display: 'block', lineHeight: 1.2 }}
					>
						{subtitle}
					</Typography>
				)}
			</Box>
		</Box>
	);

	return tooltip ? (
		<Tooltip
			title={tooltip}
			arrow
		>
			{content}
		</Tooltip>
	) : (
		content
	);
}

export default CaravanTagLink;
