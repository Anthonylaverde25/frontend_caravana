import type { MouseEvent } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import useFrameColors from '../hooks/useFrameColors';

const SHORTCUT = /Mac|iPhone|iPad/i.test(navigator.platform) ? '⌘K' : 'Ctrl K';

/** The search of the header. It opens the ⌘K window; with little room, only the magnifier stays. */
export default function FrameSearchTrigger({ onClick }: { onClick: (event: MouseEvent<HTMLElement>) => void }) {
	const colors = useFrameColors();

	return (
		<>
			<ButtonBase
				id="header-quick-actions-trigger"
				onClick={onClick}
				sx={{
					display: { xs: 'none', md: 'flex' },
					justifyContent: 'flex-start',
					gap: 1,
					width: 290,
					height: 34,
					pl: 1.25,
					pr: 1,
					mr: 0.75,
					border: '1px solid',
					borderColor: colors.line,
					borderRadius: '8px',
					bgcolor: colors.field,
					color: colors.soft,
					fontSize: 'data',
					'&:hover': { borderColor: colors.soft },
					'&.Mui-focusVisible': { outline: 2, outlineColor: colors.ink, outlineOffset: 1 }
				}}
			>
				<FuseSvgIcon size={16}>lucide:search</FuseSvgIcon>
				<Box component="span" sx={{ flex: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>
					Ir a, preguntar o registrar…
				</Box>
				<Box
					component="kbd"
					sx={{
						px: 0.75,
						border: '1px solid',
						borderColor: colors.line,
						borderRadius: '4px',
						fontSize: 'min',
						fontFamily: 'inherit',
						lineHeight: '18px'
					}}
				>
					{SHORTCUT}
				</Box>
			</ButtonBase>
			<IconButton
				id="header-quick-actions-mobile-trigger"
				onClick={onClick}
				aria-label="Buscar, preguntar o registrar"
				sx={{ display: { xs: 'inline-flex', md: 'none' } }}
			>
				<FuseSvgIcon size={18}>lucide:search</FuseSvgIcon>
			</IconButton>
		</>
	);
}
