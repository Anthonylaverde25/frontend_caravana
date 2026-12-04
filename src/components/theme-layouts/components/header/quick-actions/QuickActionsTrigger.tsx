import React, { useMemo } from 'react';
import { Box, Button, IconButton, Tooltip, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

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
  const shortcutLabel = useMemo(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform)) {
      return '⌘K';
    }
    return 'Ctrl K';
  }, []);

  return (
    <Tooltip title={`Buscar pantalla o acción (${shortcutLabel} / Alt+A)`} placement="bottom">
      <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
        {/* Desktop Trigger: Centered Command Palette Bar */}
        <Button
          id="header-quick-actions-trigger"
          onClick={onClick}
          size="small"
          variant="text"
          className={className}
          sx={{
            display: { xs: 'none', sm: 'inline-flex' },
            height: 32,
            width: { sm: 220, md: 300 },
            px: 1.25,
            borderRadius: '8px',
            textTransform: 'none',
            justifyContent: 'space-between',
            backgroundColor: (theme) =>
              open
                ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.06)
                : theme.palette.mode === 'dark'
                  ? alpha(theme.palette.common.white, 0.04)
                  : alpha(theme.palette.common.black, 0.03),
            color: 'text.secondary',
            border: '1px solid',
            borderColor: (theme) =>
              open ? alpha(theme.palette.primary.main, 0.35) : theme.palette.divider,
            transition: (theme) =>
              theme.transitions.create(['background-color', 'border-color'], {
                duration: theme.transitions.duration.shorter,
              }),
            '&:hover': {
              backgroundColor: (theme) =>
                alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.1 : 0.05),
              borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
              color: 'text.primary',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <FuseSvgIcon size={15} sx={{ color: 'text.secondary', flexShrink: 0 }}>
              heroicons-outline:magnifying-glass
            </FuseSvgIcon>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontSize: '0.8rem', fontWeight: 400, color: 'inherit' }}
            >
              Ir a pantalla o acción...
            </Typography>
          </Box>
          <Box
            component="kbd"
            sx={{
              ml: 1,
              px: 0.75,
              py: 0.15,
              borderRadius: '4px',
              fontSize: '0.65rem',
              fontWeight: 700,
              fontFamily: 'inherit',
              lineHeight: 1.3,
              flexShrink: 0,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.7),
              color: 'text.secondary',
            }}
          >
            {shortcutLabel}
          </Box>
        </Button>

        {/* Mobile Trigger: Compact Search Icon Button */}
        <IconButton
          id="header-quick-actions-mobile-trigger"
          onClick={onClick}
          size="small"
          aria-label="Buscar pantalla o acción"
          className={`h-8 w-8 p-0 ${className}`}
          sx={{
            display: { xs: 'inline-flex', sm: 'none' },
            borderRadius: '8px',
            backgroundColor: (theme) =>
              open
                ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.08 : 0.05)
                : theme.palette.mode === 'dark'
                  ? alpha(theme.palette.common.white, 0.03)
                  : alpha(theme.palette.common.black, 0.02),
            border: '1px solid',
            borderColor: (theme) =>
              open ? alpha(theme.palette.primary.main, 0.25) : theme.palette.divider,
            '&:hover': {
              backgroundColor: (theme) =>
                alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.08 : 0.05),
              borderColor: (theme) => alpha(theme.palette.primary.main, 0.25),
            },
          }}
        >
          <FuseSvgIcon size={16} sx={{ color: 'primary.main' }}>
            heroicons-outline:magnifying-glass
          </FuseSvgIcon>
        </IconButton>
      </Box>
    </Tooltip>
  );
};
