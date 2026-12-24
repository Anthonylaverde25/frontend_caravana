import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import useHasModuleNavigation from '@/components/theme-layouts/layout4/hooks/useHasModuleNavigation';
import HomeViewSwitcher from './HomeViewSwitcher';

interface HomeViewHeaderProps {
	/** Center slot: view-level tabs (XIMON flow tabs or Dashboard board tabs) integrated into the single bar. */
	center?: ReactNode;
	/** Right side: the current view's own actions (load a sheet, history, back to flows…). */
	actions?: ReactNode;
}

/**
 * Unified single-bar header shared by XIMON, its sheets/history, and the Dashboard:
 * [XIMON | Dashboard] on the left, optional inline view tabs in the center, and view actions on the right.
 */
export function HomeViewHeader({ center, actions }: HomeViewHeaderProps) {
	const hasModuleNavigation = useHasModuleNavigation();

	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: { xs: 'wrap', md: 'nowrap' },
				alignItems: 'stretch',
				columnGap: 1,
				px: { xs: 1.5, sm: 2 },
				minHeight: 48,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper',
				flexShrink: 0
			}}
		>
			{!hasModuleNavigation && (
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						minHeight: 48,
						flexShrink: 0
					}}
				>
					<HomeViewSwitcher />
				</Box>
			)}

			{center && (
				<>
					{!hasModuleNavigation && (
						<Divider
							orientation="vertical"
							flexItem
							sx={{
								display: { xs: 'none', md: 'block' },
								my: 1.5,
								mx: 0.5
							}}
						/>
					)}
					<Box
						sx={{
							display: 'flex',
							alignItems: 'stretch',
							flex: { xs: '1 0 100%', md: '1 1 0%' },
							order: { xs: 3, md: 0 },
							minWidth: 0,
							minHeight: { xs: 44, md: 48 },
							borderTop: { xs: 1, md: 0 },
							borderColor: 'divider',
							mx: { xs: -1.5, sm: -2, md: 0 },
							px: { xs: 1.5, sm: 2, md: 0 }
						}}
					>
						{center}
					</Box>
				</>
			)}

			{actions && (
				<Box
					sx={{
						ml: { xs: 'auto', md: center ? 0 : 'auto' },
						pl: { md: center ? 1 : 0 },
						display: 'flex',
						alignItems: 'stretch',
						gap: 0.5,
						minHeight: 48,
						minWidth: 0,
						maxWidth: '100%',
						flexShrink: center ? 0 : 1
					}}
				>
					{actions}
				</Box>
			)}
		</Box>
	);
}

export default HomeViewHeader;
