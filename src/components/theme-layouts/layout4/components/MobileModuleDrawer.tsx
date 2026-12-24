import { memo } from 'react';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import NavbarTheme from '@/contexts/NavbarTheme';
import NavbarStyle1Content from '../../layout1/components/navbar/style-1/NavbarStyle1Content';
import { useNavbarContext } from '../../components/navbar/contexts/NavbarContext/useNavbarContext';

const DRAWER_WIDTH = 280;

/** Phone and small tablet: the side drawer, with the modules and their screens inside. */
function MobileModuleDrawer() {
	const { mobileOpen, openMobileNavbar, closeMobileNavbar } = useNavbarContext();

	return (
		<NavbarTheme>
			<SwipeableDrawer
				id="fuse-navbar"
				anchor="left"
				open={mobileOpen}
				onOpen={openMobileNavbar}
				onClose={closeMobileNavbar}
				disableSwipeToOpen
				ModalProps={{ keepMounted: true }}
				slotProps={{ paper: { sx: { width: DRAWER_WIDTH } } }}
			>
				<NavbarStyle1Content />
			</SwipeableDrawer>
		</NavbarTheme>
	);
}

export default memo(MobileModuleDrawer);
