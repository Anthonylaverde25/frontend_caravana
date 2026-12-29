import type { ReactNode } from 'react';
import { Box, FormHelperText, Typography } from '@mui/material';

interface MoveQuestionBoxProps {
	title: string;
	error?: string;
	children: ReactNode;
}

/** The frame of one question about the bulls of a move, like the ones of the place review. */
export default function MoveQuestionBox({ title, error, children }: MoveQuestionBoxProps) {
	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', px: 2, py: 1.5 }}>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>{title}</Typography>
			{children}
			{error && error !== title && (
				<FormHelperText
					error
					sx={{ mt: 0.5 }}
				>
					{error}
				</FormHelperText>
			)}
		</Box>
	);
}
