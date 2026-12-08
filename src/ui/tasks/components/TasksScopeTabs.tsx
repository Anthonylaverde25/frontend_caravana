import type { SyntheticEvent } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import type { TaskScopeFilter } from './taskFormat';

interface TasksScopeTabsProps {
	scope: TaskScopeFilter;
	counts: Record<TaskScopeFilter, number>;
	onChange: (scope: TaskScopeFilter) => void;
}

const SCOPE_TABS: { id: TaskScopeFilter; label: string }[] = [
	{ id: 'pending', label: 'Pendientes' },
	{ id: 'urgent', label: 'Urgentes' },
	{ id: 'today', label: 'Hoy' },
	{ id: 'completed', label: 'Terminadas' }
];

/**
 * Inline scope tabs for TasksView inside HomeViewHeader, matching BoardTabs' green underline pattern.
 */
export function TasksScopeTabs({ scope, counts, onChange }: TasksScopeTabsProps) {
	const handleTabChange = (_: SyntheticEvent, value: TaskScopeFilter) => {
		onChange(value);
	};

	return (
		<Box
			sx={{
				width: '100%',
				minWidth: 0,
				display: 'flex',
				alignItems: 'stretch',
				mb: '-1px'
			}}
		>
			<Tabs
				value={scope}
				onChange={handleTabChange}
				variant="scrollable"
				scrollButtons="auto"
				allowScrollButtonsMobile
				sx={{
					minHeight: 48,
					minWidth: 0,
					flex: '0 1 auto',
					width: 'auto !important',
					backgroundColor: 'transparent !important',
					padding: '0 !important',
					borderRadius: '0 !important',
					boxShadow: 'none !important',
					'& .MuiTabs-flexContainer': {
						gap: { xs: 0.5, sm: 1 }
					},
					'& .MuiTabs-indicator': {
						top: 'auto !important',
						bottom: '0 !important',
						height: '2.5px !important',
						minHeight: '2.5px !important',
						maxHeight: '2.5px !important',
						backgroundColor: '#16a34a !important',
						borderRadius: '2px 2px 0 0 !important',
						boxShadow: 'none !important',
						border: 'none !important',
						zIndex: 2
					},
					'& .MuiTab-root': {
						minHeight: '48px !important',
						minWidth: 'auto !important',
						py: '10px !important',
						px: { xs: '10px !important', sm: '12px !important' },
						borderRadius: '0 !important',
						backgroundColor: 'transparent !important',
						border: 'none !important',
						boxShadow: 'none !important',
						textTransform: 'none',
						fontSize: '0.84rem',
						fontWeight: 500,
						color: 'text.secondary',
						'&.Mui-selected': {
							color: 'text.primary',
							fontWeight: 700
						}
					}
				}}
			>
				{SCOPE_TABS.map((tab) => (
					<Tab
						key={tab.id}
						value={tab.id}
						label={
							<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
								<span>{tab.label}</span>
								<Box
									component="span"
									sx={{
										fontSize: '0.7rem',
										fontWeight: 600,
										color: scope === tab.id ? 'primary.main' : 'text.disabled'
									}}
								>
									{counts[tab.id]}
								</Box>
							</Box>
						}
					/>
				))}
			</Tabs>
		</Box>
	);
}

export default TasksScopeTabs;
