import React from 'react';
import { Box, Tab, Tabs, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type FiscalDocumentsTabKey = 'documents' | 'delivery-notes';

interface FiscalDocumentsSubheaderProps {
	activeTab: FiscalDocumentsTabKey;
	onTabChange: (tab: FiscalDocumentsTabKey) => void;
	pendingCount?: number;
}

interface TabItem {
	value: FiscalDocumentsTabKey;
	label: string;
	icon: string;
	count?: number;
}

/**
 * Tab bar of /fiscal-documents: "Comprobantes" (/fiscal-documents) and
 * "Remitos a facturar" (/fiscal-documents/delivery-notes).
 * Follows the canonical ServicesHubSubheader / HerdHubSubheader design tokens.
 */
export default function FiscalDocumentsSubheader({
	activeTab,
	onTabChange,
	pendingCount
}: FiscalDocumentsSubheaderProps) {
	const tabs: TabItem[] = [
		{
			value: 'documents',
			label: 'Comprobantes',
			icon: 'heroicons-outline:receipt-percent'
		},
		{
			value: 'delivery-notes',
			label: 'Remitos a facturar',
			icon: 'heroicons-outline:truck',
			count: pendingCount
		}
	];

	const handleChange = (_: React.SyntheticEvent, newValue: string) => {
		onTabChange(newValue as FiscalDocumentsTabKey);
	};

	return (
		<Box
			sx={{
				width: '100%',
				borderBottom: 1,
				borderColor: 'divider',
				mb: '-1px'
			}}
		>
			<Tabs
				value={activeTab}
				onChange={handleChange}
				variant="scrollable"
				scrollButtons="auto"
				allowScrollButtonsMobile
				sx={{
					minHeight: 44,
					width: '100% !important',
					backgroundColor: 'transparent !important',
					padding: '0 !important',
					borderRadius: '0 !important',
					boxShadow: 'none !important',
					'& .MuiTabs-scroller': {
						overflow: 'auto !important'
					},
					'& .MuiTabs-flexContainer': {
						gap: { xs: 1, sm: 3 }
					},
					'& .MuiTabs-indicator': {
						top: 'auto !important',
						bottom: '0 !important',
						height: '3px !important',
						minHeight: '3px !important',
						maxHeight: '3px !important',
						backgroundColor: '#16a34a !important',
						borderRadius: '3px 3px 0 0 !important',
						boxShadow: 'none !important',
						border: 'none !important',
						zIndex: 2
					},
					'& .MuiTab-root': {
						minHeight: '44px !important',
						minWidth: 'auto !important',
						py: '10px !important',
						px: { xs: '12px !important', sm: '16px !important' },
						borderRadius: '0 !important',
						backgroundColor: 'transparent !important',
						border: 'none !important',
						boxShadow: 'none !important',
						textTransform: 'none',
						fontSize: '0.9rem',
						fontWeight: '500 !important',
						color: (theme) => (theme.palette.mode === 'dark' ? '#94a3b8 !important' : '#64748b !important'),
						letterSpacing: '0.01em',
						transition: 'color 0.15s ease-in-out',
						'&:hover': {
							color: (theme) => (theme.palette.mode === 'dark' ? '#f8fafc !important' : '#0f172a !important'),
							backgroundColor: 'transparent !important'
						},
						'&.Mui-selected': {
							color: (theme) => (theme.palette.mode === 'dark' ? '#ffffff !important' : '#0f172a !important'),
							fontWeight: '700 !important',
							backgroundColor: 'transparent !important'
						}
					}
				}}
			>
				{tabs.map((tab) => {
					const selected = activeTab === tab.value;
					const showBadge = typeof tab.count === 'number' && tab.count > 0;

					return (
						<Tab
							key={tab.value}
							value={tab.value}
							label={
								<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
									<FuseSvgIcon size={18}>{tab.icon}</FuseSvgIcon>
									<Typography
										component="span"
										sx={{
											fontSize: 'inherit',
											fontWeight: 'inherit',
											color: 'inherit'
										}}
									>
										{tab.label}
									</Typography>
									{showBadge && (
										<Box
											component="span"
											sx={{
												px: 1,
												py: 0.1,
												borderRadius: '9999px',
												fontSize: '0.72rem',
												fontWeight: 700,
												bgcolor: selected ? '#16a34a' : 'rgba(217, 119, 6, 0.14)',
												color: selected ? '#ffffff' : 'warning.dark',
												lineHeight: 1.5,
												display: 'inline-flex',
												alignItems: 'center',
												justifyContent: 'center'
											}}
										>
											{tab.count}
										</Box>
									)}
								</Box>
							}
						/>
					);
				})}
			</Tabs>
		</Box>
	);
}

