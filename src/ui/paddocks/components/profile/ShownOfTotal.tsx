import { Box } from '@mui/material';
import { GUTTER } from './lineTableSx';
import TextAction from './TextAction';

interface ShownOfTotalProps {
	shown: number;
	total: number;
	onShowAll: () => void;
}

/** The line under a table of the paddock page: how much of it is on sight, and the rest on demand. */
export default function ShownOfTotal({ shown, total, onShowAll }: ShownOfTotalProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				minHeight: 48,
				px: GUTTER,
				borderTop: 1,
				borderColor: 'divider',
				fontSize: '0.8125rem',
				color: 'text.secondary'
			}}
		>
			{`Se ven ${shown} de ${total}`}
			{total > shown && <TextAction onClick={onShowAll}>Ver todos</TextAction>}
		</Box>
	);
}
