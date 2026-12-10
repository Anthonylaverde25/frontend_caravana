import { ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface NavigatorBatchItemProps {
	name: string;
	activity: string | null;
	heads: number;
	selected: boolean;
	onSelect: () => void;
}

/** A batch inside its paddock: name, activity and heads; a click shows it in the sheet. */
export function NavigatorBatchItem({ name, activity, heads, selected, onSelect }: NavigatorBatchItemProps) {
	return (
		<ButtonBase
			onClick={onSelect}
			aria-current={selected ? 'true' : undefined}
			sx={{
				display: 'flex',
				width: 'calc(100% - 36px)',
				ml: '28px',
				mr: 1,
				my: '1px',
				px: 1.25,
				py: 1,
				gap: 1,
				borderRadius: '6px',
				justifyContent: 'flex-start',
				textAlign: 'left',
				bgcolor: (theme) => (selected ? alpha(theme.palette.primary.main, 0.1) : 'transparent'),
				'&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, selected ? 0.12 : 0.05) }
			}}
		>
			<Typography
				noWrap
				sx={{
					flex: 1,
					minWidth: 0,
					fontSize: '0.82rem',
					fontWeight: selected ? 700 : 500,
					color: selected ? 'primary.main' : 'text.primary'
				}}
			>
				{name}
			</Typography>
			{activity && (
				<Typography
					sx={{ fontSize: '0.66rem', fontWeight: 700, color: 'info.dark', textTransform: 'uppercase' }}
				>
					{activity}
				</Typography>
			)}
			<Typography sx={{ width: 32, textAlign: 'right', fontSize: '0.75rem', color: 'text.secondary' }}>
				{heads}
			</Typography>
		</ButtonBase>
	);
}

export default NavigatorBatchItem;
