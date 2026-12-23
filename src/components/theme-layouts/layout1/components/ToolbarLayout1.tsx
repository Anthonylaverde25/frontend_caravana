import Toolbar from '@mui/material/Toolbar';
import clsx from 'clsx';
import { memo } from 'react';
import NavbarToggleButton from 'src/components/theme-layouts/components/navbar/NavbarToggleButton';
import useFuseLayoutSettings from '@fuse/core/FuseLayout/useFuseLayoutSettings';
import { Layout1ConfigDefaultsType } from '@/components/theme-layouts/layout1/Layout1Config';
import useThemeMediaQuery from '../../../../@fuse/hooks/useThemeMediaQuery';
import { AppBar, Divider, IconButton, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useLocation, useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ToolbarTheme from 'src/contexts/ToolbarTheme';
import CompanySelector from '../../components/CompanySelector';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';
import QuickActionsMenu from '../../components/header/QuickActionsMenu';
import TasksToolbarButton from '../../components/tasks/TasksToolbarButton';
import VirtualAssistantNavButton from '../../components/virtual-assistant/VirtualAssistantNavButton';
import NotificationsMenu from '../../components/header/NotificationsMenu';
import UserMenu from '../../components/UserMenu';
import LightDarkModeToggle from 'src/components/LightDarkModeToggle';
import themeOptions from 'src/configs/themeOptions';
import _ from 'lodash';
import { isColorDark, getContrastSurface } from '@/utils/colorUtils';

type ToolbarLayout1Props = {
  className?: string;
};

/**
 * Enterprise Toolbar Layout 1 for GANADERO v1.
 * Ergonomic 3-zone architecture:
 * [ Left: NavbarToggle | CompanySelector ] ── [ Center: Omnibox (Ctrl+K) ] ── [ Right: Sync | Notifications | UserMenu ]
 */
function ToolbarLayout1(props: ToolbarLayout1Props) {
  const { className } = props;

  const settings = useFuseLayoutSettings();
  const config = settings.config as Layout1ConfigDefaultsType;
  const isMobile = useThemeMediaQuery((theme) => theme.breakpoints.down('md'));
  const isSmallScreen = useThemeMediaQuery((theme) => theme.breakpoints.down('sm'));
  const { settings: contrastSettings } = useContrastTheme();

  const theme = useTheme();
  const isContrastActive = contrastSettings.enabled;
  const isHeaderDark =
    isContrastActive && contrastSettings.headerBg
      ? isColorDark(contrastSettings.headerBg)
      : theme.palette.mode === 'dark';
  const navigate = useNavigate();
  const location = useLocation();
  const isSettingsActive = location.pathname.startsWith('/settings');
  const settingsSurface = getContrastSurface(isHeaderDark, isSettingsActive);

  return (
    <>
      <ToolbarTheme>
        <AppBar
          id="fuse-toolbar"
          className={clsx('relative z-20 flex', className)}
          elevation={0}
          sx={(theme) => {
            // No border or shadow: the toolbar and the navbar read as one frame,
            // and the content sheet (Layout1) draws the only dividing line.
            return {
              boxShadow: 'none',
              backgroundColor:
                isContrastActive && contrastSettings.headerBg
                  ? contrastSettings.headerBg
                  : theme.vars.palette.background.default,
              color:
                isContrastActive && contrastSettings.headerText
                  ? contrastSettings.headerText
                  : theme.vars.palette.text.primary,
              ...(isContrastActive &&
                contrastSettings.headerText && {
                  '& .MuiIconButton-root, & .MuiSvgIcon-root, & svg': {
                    color: `${contrastSettings.headerText} !important`
                  },
                  '& .MuiTypography-root:not(.company-renspa)': {
                    color: `${contrastSettings.headerText}`
                  }
                })
            };
          }}
        >
          <Toolbar className="h-12 min-h-12 p-0 md:h-12 md:min-h-12 flex items-center justify-between">
            {/* ── Left Zone: Navigation Toggle + Company Context ────── */}
            <div className="flex min-w-0 items-center gap-1 md:gap-2 px-2 md:px-3">
              {config.navbar.display && config.navbar.position === 'left' && (
                <NavbarToggleButton className="h-9 w-9 shrink-0 lg:h-7 lg:w-7 lg:border lg:border-divider" />
              )}
              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  mx: 0.5,
                  my: 1,
                  borderColor: isContrastActive && contrastSettings.headerBg
                    ? isColorDark(contrastSettings.headerBg)
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(0, 0, 0, 0.12)'
                    : undefined,
                }}
              />
              <CompanySelector />
            </div>

            {/* ── Spacer ────────────────────────────────────────────── */}
            <div className="flex-1" />

            {/* ── Right Zone: Quick Actions, Quick Tasks, Quick AI Chat, Settings, Notifications, Theme Toggle & User Identity ─ */}
            <div className="flex items-center gap-1 md:gap-2 pr-2 sm:pl-2 md:px-3 shrink-0">
              <QuickActionsMenu />

              <TasksToolbarButton />

              {/* A phone keeps what the menus do not have: XIMON is in the navigation, and the
                  settings and the dark mode are in the user menu. */}
              {!isSmallScreen && <VirtualAssistantNavButton toolbar />}

              {!isSmallScreen && <Tooltip title="Configuración del Sistema" placement="bottom">
                <IconButton
                  id="toolbar-settings-btn"
                  onClick={() => navigate('/settings')}
                  size="small"
                  aria-label="Configuración"
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '8px',
                    color: 'inherit',
                    border: `1px solid ${settingsSurface.border}`,
                    backgroundColor: settingsSurface.bg,
                    boxShadow: settingsSurface.shadow,
                    transition: 'all 0.15s ease-in-out',
                    '&:hover': {
                      borderColor: settingsSurface.hoverBorder,
                      backgroundColor: settingsSurface.hoverBg,
                    },
                  }}
                >
                  <FuseSvgIcon size={18}>heroicons-outline:cog-6-tooth</FuseSvgIcon>
                </IconButton>
              </Tooltip>}

              <NotificationsMenu />

              {!isSmallScreen && (
                <LightDarkModeToggle
                  className="h-8 w-8 p-0"
                  lightTheme={_.find(themeOptions, { id: 'Default' })}
                  darkTheme={_.find(themeOptions, { id: 'Default Dark' })}
                />
              )}

              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  mx: 0.5,
                  my: 1,
                  borderColor: isContrastActive && contrastSettings.headerBg
                    ? isColorDark(contrastSettings.headerBg)
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(0, 0, 0, 0.12)'
                    : undefined,
                }}
              />

              <UserMenu
                dense
                onlyAvatar={isSmallScreen}
                arrowIcon="heroicons-mini:chevron-down"
                showRoleBadge={false}
                popoverProps={{
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'right',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'right',
                  },
                }}
              />
            </div>

            {config.navbar.display && config.navbar.position === 'right' && (
              <>
                {!isMobile && <NavbarToggleButton />}
                {isMobile && (
                  <NavbarToggleButton className="h-8 w-8 p-0 sm:mx-2" />
                )}
              </>
            )}
          </Toolbar>
        </AppBar>
      </ToolbarTheme>
    </>
  );
}

export default memo(ToolbarLayout1);
