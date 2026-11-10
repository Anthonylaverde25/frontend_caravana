import { Box, ButtonBase } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SettingsNavItemConfig } from '../../config/settingsNavigation';

interface SettingsNavItemProps {
  item: SettingsNavItemConfig;
  active: boolean;
  count?: number;
  onSelect: () => void;
}

/** One entry of the /settings menu: icon, title and record count; the active one as a tinted pill. */
export default function SettingsNavItem({ item, active, count, onSelect }: SettingsNavItemProps) {
  return (
    <ButtonBase
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      sx={(theme) => ({
        width: '100%',
        minHeight: 40,
        justifyContent: 'flex-start',
        gap: 1.5,
        px: 1.5,
        borderRadius: '8px',
        bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
        color: active ? 'primary.main' : 'text.primary',
        fontSize: '0.875rem',
        fontWeight: active ? 700 : 500,
        '&:hover': { bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : 'action.hover' },
        '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
      })}
    >
      <FuseSvgIcon size={18} sx={{ color: active ? 'primary.main' : 'text.secondary', flexShrink: 0 }}>
        {item.icon}
      </FuseSvgIcon>
      <Box component="span" sx={{ flex: 1, textAlign: 'left' }}>
        {item.title}
      </Box>
      {count != null && (
        <Box component="span" sx={{ fontSize: '0.75rem', fontWeight: 500, color: active ? 'primary.main' : 'text.secondary' }}>
          {count}
        </Box>
      )}
    </ButtonBase>
  );
}
