import { Box, Typography } from '@mui/material';

interface SheetHeaderProps {
	overline: React.ReactNode;
	title: string;
	subtitle: React.ReactNode;
	actions: React.ReactNode;
	/** 'below': the actions sit under the description at any width; 'side': beside it while there is room. */
	actionsPlacement?: 'side' | 'below';
}

/** The top of a detail sheet: what it is, its name, one line of context and its actions. */
export function SheetHeader({ overline, title, subtitle, actions, actionsPlacement = 'side' }: SheetHeaderProps) {
	const below = actionsPlacement === 'below';

	return (
		<Box
			sx={{
				px: 3,
				pt: 2.25,
				pb: 2,
				borderBottom: 1,
				borderColor: 'divider',
				display: 'flex',
				flexDirection: below ? 'column' : 'row',
				flexWrap: 'wrap',
				alignItems: below ? 'stretch' : 'flex-start',
				gap: below ? 1.5 : 2
			}}
		>
			<Box sx={{ flex: below ? 'none' : '1 1 360px', minWidth: 0 }}>
				{overline}
				<Typography
					component="h2"
					sx={{ mt: 0.5, fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.25 }}
				>
					{title}
				</Typography>
				<Typography
					component="div"
					sx={{ mt: 0.5, fontSize: '0.82rem', color: 'text.secondary' }}
				>
					{subtitle}
				</Typography>
			</Box>
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>{actions}</Box>
		</Box>
	);
}

export default SheetHeader;
