import React from 'react';
import { Box, Button, MenuItem, TextField, alpha, useTheme } from '@mui/material';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import type { PendingOrdersAssigneeFilter } from '../pendingOrders';

interface PendingOrdersAssigneeFilterBarProps {
	value: PendingOrdersAssigneeFilter;
	onChange: (value: PendingOrdersAssigneeFilter) => void;
	activeEmployeeId: number | null;
	counts: {
		all: number;
		mine: number;
		unassigned: number;
	};
}

const ALL_EMPLOYEES = '';

/**
 * Responsibility filter bar for "Órdenes a ejecutar": quick segmented pills for all, my orders
 * (when the signed-in user is linked to a staff member), and unassigned, plus a staff selector.
 */
export const PendingOrdersAssigneeFilterBar: React.FC<PendingOrdersAssigneeFilterBarProps> = ({
	value,
	onChange,
	activeEmployeeId,
	counts
}) => {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const accent = isDark ? '#60a5fa' : '#0a6ed1';
	const { data: employees = [] } = useEmployeeOptions();

	const pills: { id: 'ALL' | 'MINE' | 'UNASSIGNED'; label: string; count: number }[] = [
		{ id: 'ALL', label: 'Todos', count: counts.all },
		...(activeEmployeeId !== null ? [{ id: 'MINE' as const, label: 'Mis órdenes', count: counts.mine }] : []),
		{ id: 'UNASSIGNED', label: 'Sin asignar', count: counts.unassigned }
	];

	const selectedEmployeeId = typeof value === 'number' ? value : ALL_EMPLOYEES;

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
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
				{pills.map((pill) => {
					const isSelected = value === pill.id;

					return (
						<Button
							key={pill.id}
							size="small"
							onClick={() => onChange(pill.id)}
							aria-label={pill.label}
							sx={{
								minWidth: 0,
								px: 1.25,
								height: 26,
								borderRadius: '6px',
								fontSize: '0.72rem',
								fontWeight: isSelected ? 700 : 500,
								textTransform: 'none',
								whiteSpace: 'nowrap',
								color: isSelected ? accent : isDark ? '#94a3b8' : '#64748b',
								bgcolor: isSelected ? alpha(accent, 0.12) : 'transparent',
								'&:hover': {
									bgcolor: isSelected
										? alpha(accent, 0.16)
										: isDark
											? 'rgba(255,255,255,0.07)'
											: '#edf1f5'
								}
							}}
						>
							{pill.label} ({pill.count})
						</Button>
					);
				})}
			</Box>

			{employees.length > 0 && (
				<TextField
					select
					size="small"
					variant="outlined"
					value={selectedEmployeeId}
					onChange={(e) => onChange(e.target.value === ALL_EMPLOYEES ? 'ALL' : Number(e.target.value))}
					SelectProps={{ displayEmpty: true }}
					sx={{
						minWidth: 190,
						'& .MuiOutlinedInput-root': {
							height: 32,
							borderRadius: '8px',
							fontSize: '0.78rem'
						}
					}}
				>
					<MenuItem value={ALL_EMPLOYEES}>
						<em>Filtrar por personal…</em>
					</MenuItem>
					{employees.map((employee) => (
						<MenuItem
							key={employee.id}
							value={employee.id}
						>
							{employee.name}
						</MenuItem>
					))}
				</TextField>
			)}
		</Box>
	);
};

export default PendingOrdersAssigneeFilterBar;
