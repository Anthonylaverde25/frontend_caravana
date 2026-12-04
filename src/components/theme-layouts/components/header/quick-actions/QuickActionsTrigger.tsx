import React, { useMemo } from 'react';
import { Box, Button, IconButton, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';
import { isColorDark, getContrastSurface } from '@/utils/colorUtils';

interface QuickActionsTriggerProps {
  open: boolean;
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
  className?: string;
}

export const QuickActionsTrigger: React.FC<QuickActionsTriggerProps> = ({
  open,
  onClick,
  className = '',
}) => {
  const theme = useTheme();
  const { settings: contrastSettings } = useContrastTheme();

  const isHeaderDark =
    contrastSettings.enabled && contrastSettings.headerBg
      ? isColorDark(contrastSettings.headerBg)
      : theme.palette.mode === 'dark';
  const surface = getContrastSurface(isHeaderDark, open);

  const shortcutLabel = useMemo(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform)) {
      return '⌘K';
    }
    return 'Ctrl K';
  }, []);

  return (
    <Tooltip title={`Acciones rápidas (${shortcutLabel} / Alt+A)`} placement="bottom">
      <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
        {/* Desktop Trigger: Compact Quick Actions Button matching CompanySelector surface */}
        <Button
          id="header-quick-actions-trigger"
          onClick={onClick}
          size="small"
          variant="text"
          className={className}
          sx={{
            display: { xs: 'none', sm: 'inline-flex' },
            height: 34,
            px: 1.25,
            gap: 0.75,
            borderRadius: '8px',
            textTransform: 'none',
            color: 'inherit',
            border: `1px solid ${surface.border}`,
            backgroundColor: surface.bg,
            boxShadow: surface.shadow,
            transition: 'all 0.15s ease-in-out',
            '&:hover': {
              borderColor: surface.hoverBorder,
              backgroundColor: surface.hoverBg,
              boxShadow: isHeaderDark
                ? '0 3px 8px rgba(0, 0, 0, 0.35)'
                : '0 2px 6px rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          <FuseSvgIcon size={16}>heroicons-outline:bolt</FuseSvgIcon>
          <Typography
            component="span"
            noWrap
            sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'inherit' }}
          >
            Acciones rápidas
          </Typography>
          <Box
            component="kbd"
            sx={{
              ml: 0.25,
              px: 0.65,
              py: 0.15,
              borderRadius: '4px',
              fontSize: '0.65rem',
              fontWeight: 700,
              fontFamily: 'inherit',
              lineHeight: 1.3,
              flexShrink: 0,
              border: `1px solid ${surface.border}`,
              bgcolor: isHeaderDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)',
              color: 'inherit',
            }}
          >
            {shortcutLabel}
          </Box>
        </Button>

        {/* Mobile Trigger: Compact Icon Button matching CompanySelector surface */}
        <IconButton
          id="header-quick-actions-mobile-trigger"
          onClick={onClick}
          size="small"
          aria-label="Acciones rápidas"
          className={className}
          sx={{
            display: { xs: 'inline-flex', sm: 'none' },
            width: 34,
            height: 34,
            borderRadius: '8px',
            color: 'inherit',
            border: `1px solid ${surface.border}`,
            backgroundColor: surface.bg,
            boxShadow: surface.shadow,
            transition: 'all 0.15s ease-in-out',
            '&:hover': {
              borderColor: surface.hoverBorder,
              backgroundColor: surface.hoverBg,
            },
          }}
        >
          <FuseSvgIcon size={17}>heroicons-outline:bolt</FuseSvgIcon>
        </IconButton>
      </Box>
    </Tooltip>
  );
};
