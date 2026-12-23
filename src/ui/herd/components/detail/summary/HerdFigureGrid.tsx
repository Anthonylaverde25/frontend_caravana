import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

export interface HerdFigure {
	label: string;
	value: string;
	hint: string;
	/** There is no figure to read, only why: told smaller and in grey. */
	muted?: boolean;
	/** Under the hint: what can be done about the figure. */
	footer?: ReactNode;
}

/** The main figures of a page (a batch, a paddock) in a row split by hairlines. */
export function HerdFigureGrid({ figures }: { figures: HerdFigure[] }) {
	return (
		<Box sx={{ px: { xs: 2.5, md: 3.5 }, py: 3 }}>
			{/* The clip hides the rule of whichever figure starts a line. */}
			<Box sx={{ overflow: 'hidden' }}>
				<Box
					component="dl"
					sx={{
						m: 0,
						ml: '-25px',
						display: 'grid',
						gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 100%), 1fr))',
						rowGap: 2.5
					}}
				>
					{figures.map((figure) => (
						<Box
							key={figure.label}
							sx={{ pl: 3, borderLeft: 1, borderColor: 'divider', minWidth: 0 }}
						>
							<Typography
								component="dt"
								sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
							>
								{figure.label}
							</Typography>
							<Typography
								component="dd"
								sx={{
									m: 0,
									mt: 0.25,
									fontSize: figure.muted ? '1.15rem' : '1.75rem',
									lineHeight: figure.muted ? '2.1rem' : 1.2,
									fontWeight: 600,
									color: figure.muted ? 'text.secondary' : undefined,
									letterSpacing: '-0.02em'
								}}
							>
								{figure.value}
							</Typography>
							<Typography
								component="dd"
								sx={{ m: 0, mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}
							>
								{figure.hint}
							</Typography>
							{figure.footer && (
								<Box
									component="dd"
									sx={{ m: 0, mt: 0.5 }}
								>
									{figure.footer}
								</Box>
							)}
						</Box>
					))}
				</Box>
			</Box>
		</Box>
	);
}

export default HerdFigureGrid;
