import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';

interface NavigatorFreePaddocksProps {
	paddocks: PaddockOccupancy[];
	selectedId: number | null;
	onSelect: (id: number) => void;
}

/** The paddocks at rest, at the foot of the list: one line each, the longest rested first. */
export function NavigatorFreePaddocks({ paddocks, selectedId, onSelect }: NavigatorFreePaddocksProps) {
	if (paddocks.length === 0) return null;

	const sorted = [...paddocks].sort((a, b) => (b.daysResting ?? -1) - (a.daysResting ?? -1));

	return (
		<Box sx={{ mx: 1.75, mt: 1, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
			<Typography
				sx={{
					fontSize: '0.7rem',
					fontWeight: 700,
					color: 'text.secondary',
					textTransform: 'uppercase',
					letterSpacing: '0.05em'
				}}
			>
				{`Libres · ${paddocks.length}`}
			</Typography>
			{sorted.map((p) => {
				const selected = p.id === selectedId;
				return (
					<ButtonBase
						key={p.id}
						onClick={() => onSelect(p.id)}
						aria-current={selected ? 'true' : undefined}
						sx={{
							display: 'flex',
							width: '100%',
							gap: 1,
							mt: 0.5,
							px: 0.75,
							py: 0.85,
							borderRadius: '6px',
							justifyContent: 'flex-start',
							textAlign: 'left',
							bgcolor: (theme) => (selected ? alpha(theme.palette.primary.main, 0.1) : 'transparent')
						}}
					>
						<Typography
							noWrap
							sx={{ flex: 1, minWidth: 0, fontSize: '0.8rem', color: 'text.secondary' }}
						>
							<Box
								component="span"
								sx={{ fontWeight: 700, color: selected ? 'primary.main' : 'text.primary' }}
							>
								{p.name}
							</Box>
							{formatHa(p.areaHa) ? ` · ${formatHa(p.areaHa)}` : ''}
						</Typography>
						<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
							{p.daysResting !== null ? `descansa ${sinceLabel(p.daysResting)}` : 'sin uso'}
						</Typography>
					</ButtonBase>
				);
			})}
		</Box>
	);
}

export default NavigatorFreePaddocks;
