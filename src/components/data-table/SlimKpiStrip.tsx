import { Box, ButtonBase, Typography } from '@mui/material';

export interface SlimKpi {
	id: string;
	label: string;
	value: string;
	detail?: string;
	/** Something to solve: the cell in the warning tone. */
	attention?: boolean;
	onClick?: () => void;
}

/** The figures of a listing in one line of 56px, so the table starts high; on a phone they slide. */
export default function SlimKpiStrip({ items, ariaLabel }: { items: SlimKpi[]; ariaLabel: string }) {
	return (
		<Box
			component="section"
			aria-label={ariaLabel}
			sx={{
				display: 'flex',
				border: 1,
				borderColor: 'divider',
				borderRadius: '8px',
				bgcolor: 'background.default',
				overflowX: 'auto',
				scrollbarWidth: 'none',
				'& > *': { flex: '1 0 auto', maxWidth: { sm: 340 }, minHeight: 54, px: 2, py: 0.75 },
				'& > *:not(:last-child)': { borderRight: 1, borderColor: 'divider' }
			}}
		>
			{items.map(({ id, label, value, detail, attention = false, onClick }) => {
				const content = (
					<>
						<Typography sx={{ fontSize: 'min', color: attention ? 'tone.attention.main' : 'text.secondary' }}>{label}</Typography>
						<Typography
							noWrap
							title={detail}
							sx={{
								fontSize: 'section',
								fontWeight: 600,
								lineHeight: 1.3,
								fontVariantNumeric: 'tabular-nums',
								color: attention ? 'tone.attention.main' : 'text.primary'
							}}
						>
							{value}
							{detail && (
								<Box
									component="span"
									sx={{ ml: 0.75, fontSize: 'min', fontWeight: 400, color: attention ? 'inherit' : 'text.secondary' }}
								>
									{detail}
								</Box>
							)}
						</Typography>
					</>
				);

				return onClick ? (
					<ButtonBase
						key={id}
						onClick={onClick}
						sx={{ display: 'block', textAlign: 'left', px: 2, py: 0.75, bgcolor: attention ? 'tone.attention.soft' : undefined }}
					>
						{content}
					</ButtonBase>
				) : (
					<Box
						key={id}
						sx={{ minWidth: 0 }}
					>
						{content}
					</Box>
				);
			})}
		</Box>
	);
}
