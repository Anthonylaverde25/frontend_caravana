import type { ReactNode } from 'react';
import { Box, Table, Typography } from '@mui/material';
import ResponsiveTableContainer from '@/components/sheet-grid/ResponsiveTableContainer';

interface PaddockLandSectionProps {
	title: string;
	/** What the records say, in a line. */
	summary?: string | null;
	actions?: ReactNode;
	children: ReactNode;
}

/** One subject of «Suelo y agua»: its name, what it says today and its actions; beside them, its records. */
export default function PaddockLandSection({ title, summary, actions, children }: PaddockLandSectionProps) {
	return (
		<Box
			component="section"
			sx={{
				display: 'grid',
				gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '256px minmax(0, 1fr)' },
				columnGap: 4,
				rowGap: 1.5,
				px: { xs: 2.5, md: 3.5 },
				py: 3
			}}
		>
			<div>
				<Typography
					component="h2"
					sx={{ fontSize: '0.95rem', fontWeight: 700 }}
				>
					{title}
				</Typography>
				{summary && (
					<Typography sx={{ mt: 0.25, fontSize: '0.8125rem', color: 'text.secondary' }}>{summary}</Typography>
				)}
				{actions && (
					<Box
						sx={{
							display: 'flex',
							flexDirection: { xs: 'row', md: 'column' },
							flexWrap: 'wrap',
							alignItems: 'flex-start',
							columnGap: 2,
							rowGap: 0.5,
							mt: 1
						}}
					>
						{actions}
					</Box>
				)}
			</div>
			<Box sx={{ minWidth: 0 }}>{children}</Box>
		</Box>
	);
}

/** The records of a subject; on a phone each row is a card. */
export function LandTable({ minWidth, children }: { minWidth: number; children: ReactNode }) {
	return (
		<ResponsiveTableContainer>
			<Table sx={{ minWidth: { sm: minWidth } }}>{children}</Table>
		</ResponsiveTableContainer>
	);
}

/** In place of the records when there are none, or they could not be read. */
export function LandEmpty({ children }: { children: string }) {
	return <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>{children}</Typography>;
}
