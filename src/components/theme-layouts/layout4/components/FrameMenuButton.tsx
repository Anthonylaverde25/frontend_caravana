import type { MouseEvent, ReactNode } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import useFrameColors from '../hooks/useFrameColors';

interface FrameMenuButtonProps {
	id: string;
	children: ReactNode;
	open: boolean;
	onClick: (event: MouseEvent<HTMLElement>) => void;
	/** The place one is in (the module) reads stronger than its context (the company). */
	strong?: boolean;
	label: string;
}

/** A name of the header that opens a list: the company and the module. */
export default function FrameMenuButton({ id, children, open, onClick, strong = false, label }: FrameMenuButtonProps) {
	const colors = useFrameColors();

	return (
		<ButtonBase
			id={id}
			onClick={onClick}
			aria-label={label}
			aria-haspopup="menu"
			aria-expanded={open}
			sx={{
				display: 'flex',
				gap: 0.75,
				height: 36,
				minWidth: 0,
				px: 1,
				borderRadius: '8px',
				fontSize: 'data',
				fontWeight: strong ? 600 : 400,
				color: strong ? colors.ink : colors.soft,
				bgcolor: open ? colors.hover : 'transparent',
				'&:hover': { bgcolor: colors.hover },
				'&.Mui-focusVisible': { outline: 2, outlineColor: colors.ink, outlineOffset: -2 },
				'& > span:first-of-type': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
			}}
		>
			<span>{children}</span>
			<FuseSvgIcon size={14} sx={{ color: 'inherit', flexShrink: 0 }}>
				lucide:chevron-down
			</FuseSvgIcon>
		</ButtonBase>
	);
}
