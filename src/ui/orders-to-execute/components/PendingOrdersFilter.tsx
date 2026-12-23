import React from 'react';
import { Box, Button, alpha, useTheme } from '@mui/material';
import { KIND_LABELS, PendingOrderKind } from '../pendingOrders';

export type PendingOrdersFilterValue = PendingOrderKind | 'ALL';

interface PendingOrdersFilterProps {
	value: PendingOrdersFilterValue;
	onChange: (value: PendingOrdersFilterValue) => void;
	counts: Record<PendingOrdersFilterValue, number>;
}

const ORDER: PendingOrdersFilterValue[] = ['ALL', 'ENTRY', 'EXIT', 'TRANSFER', 'SERVICE', 'BIRTH', 'WEANING'];

const plural: Record<PendingOrderKind, string> = {
	ENTRY: 'Ingresos',
	EXIT: 'Egresos',
	TRANSFER: 'Traslados',
	SERVICE: 'Servicios',
	BIRTH: 'Pariciones',
	WEANING: 'Destetes'
};

/** Segmented pills with their counts, as in the order trays. */
export const PendingOrdersFilter: React.FC<PendingOrdersFilterProps> = ({ value, onChange, counts }) => {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const color = isDark ? '#60a5fa' : '#0a6ed1';

	return (
		<Box
			sx={{
				display: 'inline-flex',
				scrollbarWidth: 'none',
				// What does not fit slides; a button never shrinks over the next one.
				'& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
				alignItems: 'center',
				gap: 0.25,
				p: 0.25,
				borderRadius: '8px',
				border: '1px solid',
				borderColor: 'divider',
				bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
				overflowX: 'auto',
				maxWidth: '100%'
			}}
		>
			{ORDER.map((id) => {
				const isSelected = value === id;

				return (
					<Button
						key={id}
						size="small"
						onClick={() => onChange(id)}
						aria-label={id === 'ALL' ? 'Todas' : KIND_LABELS[id]}
						sx={{
							minWidth: 0,
							px: 1.25,
							height: 26,
							borderRadius: '6px',
							fontSize: '0.72rem',
							fontWeight: isSelected ? 700 : 500,
							textTransform: 'none',
							whiteSpace: 'nowrap',
							color: isSelected ? color : isDark ? '#94a3b8' : '#64748b',
							bgcolor: isSelected ? alpha(color, 0.12) : 'transparent',
							'&:hover': {
								bgcolor: isSelected ? alpha(color, 0.16) : isDark ? 'rgba(255,255,255,0.07)' : '#edf1f5'
							}
						}}
					>
						{id === 'ALL' ? 'Todas' : plural[id]} ({counts[id] ?? 0})
					</Button>
				);
			})}
		</Box>
	);
};

export default PendingOrdersFilter;
