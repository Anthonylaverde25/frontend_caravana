import React from 'react';
import { Box, IconButton, Tab, Tabs, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { DashboardBoard } from '../../types/dashboard.types';

interface BoardTabsProps {
	boards: DashboardBoard[];
	activeBoardId: string;
	disabled?: boolean;
	onSelect: (id: string) => void;
	onCreate?: () => void;
	/** When embedded inside HomeViewHeader, omits the standalone bottom border. */
	embedded?: boolean;
}

/**
 * Tab bar for switching between boards.
 * Implements the canonical tab navigation pattern from /items:
 * full-width subheader integration, vibrant green underline indicator,
 * and clean typography. A trailing "+" right after the last tab creates a board.
 */
export function BoardTabs({
	boards,
	activeBoardId,
	disabled = false,
	onSelect,
	onCreate,
	embedded = false
}: BoardTabsProps) {
	const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
		onSelect(newValue);
	};

	return (
		<Box
			sx={{
				width: '100%',
				minWidth: 0,
				display: 'flex',
				alignItems: embedded ? 'stretch' : 'center',
				gap: 0.5,
				borderBottom: embedded ? 0 : 1,
				borderColor: 'divider',
				mb: '-1px'
			}}
		>
			<Tabs
				value={activeBoardId}
				onChange={handleTabChange}
				variant="scrollable"
				scrollButtons="auto"
				allowScrollButtonsMobile
				sx={{
					minHeight: embedded ? 48 : 44,
					minWidth: 0,
					flex: '0 1 auto',
					width: 'auto !important',
					backgroundColor: 'transparent !important',
					padding: '0 !important',
					borderRadius: '0 !important',
					boxShadow: 'none !important',
					'& .MuiTabs-scroller': {
						overflow: 'auto !important'
					},
					'& .MuiTabs-flexContainer': {
						gap: embedded ? { xs: 0.5, sm: 1 } : { xs: 1, sm: 3 }
					},
					// Explicitly override Fuse theme's pill indicator with bottom underline
					'& .MuiTabs-indicator': {
						top: 'auto !important',
						bottom: '0 !important',
						height: '2.5px !important',
						minHeight: '2.5px !important',
						maxHeight: '2.5px !important',
						backgroundColor: '#16a34a !important', // Vibrant green canonical tab indicator
						borderRadius: '2px 2px 0 0 !important',
						boxShadow: 'none !important',
						border: 'none !important',
						zIndex: 2
					},
					// Explicitly override Fuse theme's button-like Tab styles
					'& .MuiTab-root': {
						minHeight: embedded ? '48px !important' : '44px !important',
						minWidth: 'auto !important',
						py: '10px !important',
						px: embedded ? { xs: '10px !important', sm: '12px !important' } : { xs: '12px !important', sm: '16px !important' },
						borderRadius: '0 !important',
						backgroundColor: 'transparent !important',
						border: 'none !important',
						boxShadow: 'none !important',
						textTransform: 'none',
						fontSize: embedded ? '0.84rem' : '0.9rem',
						fontWeight: '500 !important',
						color: (theme) => (theme.palette.mode === 'dark' ? '#94a3b8 !important' : '#64748b !important'),
						letterSpacing: '0.01em',
						transition: 'color 0.15s ease-in-out',
						display: 'inline-flex',
						flexDirection: 'row',
						alignItems: 'center',
						gap: 1,
						'&:hover': {
							color: (theme) => (theme.palette.mode === 'dark' ? '#f8fafc !important' : '#0f172a !important'),
							backgroundColor: 'transparent !important'
						},
						'&.Mui-selected': {
							color: (theme) => (theme.palette.mode === 'dark' ? '#ffffff !important' : '#0f172a !important'),
							fontWeight: '700 !important',
							backgroundColor: 'transparent !important'
						},
						'&.Mui-disabled': {
							opacity: 0.5
						}
					},
					// Reset icon spacing when icon is used
					'& .MuiTab-root.MuiTab-labelIcon': {
						minHeight: embedded ? '48px !important' : '44px !important'
					},
					'& .MuiTab-root > .MuiTab-iconWrapper': {
						marginRight: '8px !important',
						marginBottom: '0 !important'
					}
				}}
			>
				{boards.map((board) => (
					<Tab
						key={board.id}
						value={board.id}
						disabled={disabled && board.id !== activeBoardId}
						icon={board.icon ? <FuseSvgIcon size={18}>{board.icon}</FuseSvgIcon> : undefined}
						iconPosition="start"
						label={board.name}
					/>
				))}
			</Tabs>
			{onCreate && (
				<Tooltip title="Nuevo tablero">
					<span style={{ display: 'inline-flex', alignItems: 'center' }}>
						<IconButton
							size="small"
							aria-label="Nuevo tablero"
							disabled={disabled}
							onClick={onCreate}
							sx={{
								width: 30,
								height: 30,
								flexShrink: 0,
								borderRadius: '6px',
								border: 1,
								borderStyle: 'dashed',
								borderColor: 'divider',
								color: 'primary.main'
							}}
						>
							<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>
						</IconButton>
					</span>
				</Tooltip>
			)}
		</Box>
	);
}

export default BoardTabs;
