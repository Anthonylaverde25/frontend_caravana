import type { ReactNode } from 'react';
import { Button } from '@mui/material';

interface TextActionProps {
	children: ReactNode;
	disabled?: boolean;
	onClick: () => void;
}

/** A quiet action beside the fact it changes, as wide as its text. */
export default function TextAction({ children, disabled = false, onClick }: TextActionProps) {
	return (
		<Button
			variant="text"
			size="small"
			disabled={disabled}
			onClick={onClick}
			sx={{
				p: 0,
				minWidth: 0,
				fontSize: '0.8125rem',
				fontWeight: 600,
				lineHeight: 1.6,
				textAlign: 'left',
				textTransform: 'none',
				'&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
			}}
		>
			{children}
		</Button>
	);
}
