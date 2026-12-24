import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { GUTTER } from './lineTableSx';
import type { TodayCard } from './todayCards';

/** Longer than this it is a name, not a figure: smaller, so it fits its card. */
const FIGURE_LENGTH = 18;

interface TodaySectionProps {
	cards: TodayCard[];
	action?: ReactNode;
	/** Under the cards: what the day asks for. */
	children?: ReactNode;
}

/** «Hoy»: how the paddock is, in up to four cards: what it is, its value and one line. */
export default function TodaySection({ cards, action, children }: TodaySectionProps) {
	return (
		<Box
			component="section"
			sx={{ px: GUTTER, pb: 3, bgcolor: 'background.default' }}
		>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					gap: 2,
					minHeight: 60
				}}
			>
				<Typography
					component="h2"
					sx={{ fontSize: '1rem', fontWeight: 600 }}
				>
					Hoy
				</Typography>
				{action}
			</Box>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: {
						xs: 'repeat(2, minmax(0, 1fr))',
						md: `repeat(${Math.max(cards.length, 2)}, minmax(0, 1fr))`
					},
					gap: { xs: 1.25, sm: 2 },
					'& > :last-child:nth-of-type(odd)': { gridColumn: { xs: '1 / -1', md: 'auto' } }
				}}
			>
				{cards.map((card) => (
					<Card
						key={card.label}
						{...card}
					/>
				))}
			</Box>
			{children && <Box sx={{ mt: 2 }}>{children}</Box>}
		</Box>
	);
}

function Card({ label, value, unit, note, muted = false }: TodayCard) {
	return (
		<Box
			sx={{
				minWidth: 0,
				px: { xs: 1.75, sm: 2.5 },
				py: { xs: 1.75, sm: 2 },
				borderRadius: '10px',
				bgcolor: 'background.paper',
				boxShadow: '0 1px 2px rgba(31, 35, 43, 0.07)'
			}}
		>
			<Typography sx={{ fontSize: '0.8125rem', lineHeight: '18px', color: 'text.secondary' }}>{label}</Typography>
			<Typography
				sx={{
					mt: 0.75,
					mb: 0.5,
					fontSize: value.length > FIGURE_LENGTH || muted ? '1.125rem' : { xs: '1.25rem', sm: '1.5rem' },
					fontWeight: 600,
					lineHeight: value.length > FIGURE_LENGTH ? '24px' : '30px',
					letterSpacing: '-0.015em',
					overflowWrap: 'anywhere',
					color: muted ? 'text.secondary' : 'text.primary'
				}}
			>
				{value}
				{unit && (
					<Box
						component="span"
						sx={{
							ml: 0.625,
							fontSize: '0.875rem',
							fontWeight: 400,
							lineHeight: 1,
							letterSpacing: 0,
							color: 'text.secondary'
						}}
					>
						{unit}
					</Box>
				)}
			</Typography>
			{note && (
				<Typography sx={{ fontSize: '0.8125rem', lineHeight: '18px', color: 'text.secondary' }}>
					{note}
				</Typography>
			)}
		</Box>
	);
}
