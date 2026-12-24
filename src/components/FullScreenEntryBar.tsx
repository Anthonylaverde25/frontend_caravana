import { AppBar, Box, Button, CircularProgress, IconButton, Toolbar, Typography, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';

interface FullScreenEntryBarProps {
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryIcon: string;
  busy: boolean;
  onClose: () => void;
  onPrimary: () => void;
  secondaryAction?: React.ReactNode;
}

/**
 * Top bar of the full-screen entry sheets ("Cargar tacto", "Registrar partos"): close, cancel and
 * the primary action. The primary action is validated on click, never disabled for missing data.
 */
export default function FullScreenEntryBar({
  title,
  subtitle,
  primaryLabel,
  primaryIcon,
  busy,
  onClose,
  onPrimary,
  secondaryAction
}: FullScreenEntryBarProps) {
  const { settings: contrast } = useContrastTheme();
  // In dark the action color is light: a whole bar of it would glare, so the bar takes the frame's.
  const isDark = useTheme().palette.mode === 'dark';
  const barBg = contrast.headerBg || (isDark ? 'background.default' : 'primary.main');
  const barText = contrast.headerText || (isDark ? 'text.primary' : 'primary.contrastText');

  return (
    <AppBar position="relative" elevation={0} sx={{ bgcolor: barBg, color: barText }}>
      <Toolbar
        sx={{
          gap: { xs: 1, sm: 2 },
          px: { xs: 1.5, sm: 2 },
          // With two actions, a phone gives them their own row and the title keeps the first one.
          ...(secondaryAction && { flexWrap: { xs: 'wrap', sm: 'nowrap' }, justifyContent: 'flex-end', py: { xs: 0.75, sm: 0 } })
        }}
      >
        <IconButton edge="start" color="inherit" onClick={onClose} aria-label="Cerrar">
          <FuseSvgIcon size={22}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
        <Box sx={{ flex: secondaryAction ? { xs: '1 1 calc(100% - 56px)', sm: 1 } : 1, minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: { xs: '0.95rem', sm: '1.25rem' } }} noWrap>
            {title}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8, display: { xs: 'none', md: 'block' } }} noWrap>
            {subtitle}
          </Typography>
        </Box>
        <Button color="inherit" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 600, display: { xs: 'none', sm: 'inline-flex' } }}>
          Cancelar
        </Button>
        {secondaryAction}
        <Button
          variant="contained"
          color="inherit"
          disableElevation
          onClick={onPrimary}
          disabled={busy}
          startIcon={busy ? <CircularProgress size={14} color="inherit" /> : <FuseSvgIcon size={16}>{primaryIcon}</FuseSvgIcon>}
          sx={{
            flexShrink: 0,
            px: { xs: 1.25, sm: 2 },
            fontSize: { xs: '0.8rem', sm: '0.875rem' },
            // On a phone the space goes to the title and the label.
            '& .MuiButton-startIcon': { display: { xs: busy ? 'inherit' : 'none', sm: 'inherit' } },
            textTransform: 'none',
            fontWeight: 700,
            borderRadius: '6px',
            // The inverse of the bar, so it reads on a light contrast header as well as on the green one.
            bgcolor: barText,
            color: barBg,
            '&:hover': { bgcolor: barText, opacity: 0.9 },
          }}
        >
          {primaryLabel}
        </Button>
      </Toolbar>
    </AppBar>
  );
}
