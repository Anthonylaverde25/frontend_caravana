import { useMemo, useState } from 'react';
import { Box, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SETTINGS_NAVIGATION_GROUPS, SettingsSectionId } from '../../config/settingsNavigation';
import SettingsNavItem from './SettingsNavItem';
import { useCan } from '@/features/access/useCan';

interface SettingsNavProps {
  activeSection: SettingsSectionId;
  onSelectSection: (id: SettingsSectionId) => void;
  /** How many records a section holds, shown after its name. */
  counts?: Partial<Record<SettingsSectionId, number>>;
}

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/**
 * The inner menu of /settings: a filter over the sections, then the sections grouped by subject,
 * each with its icon and record count. On a phone it becomes a single select.
 */
export default function SettingsNav({ activeSection, onSelectSection, counts = {} }: SettingsNavProps) {
  const [query, setQuery] = useState('');
  const can = useCan();

  // The filter matches the section title, its description or its group.
  const groups = useMemo(() => {
    const needle = normalize(query.trim());
    // A section the role does not open is not offered, nor a group left without sections.
    const allowed = SETTINGS_NAVIGATION_GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) })).filter(
      (group) => group.items.length > 0
    );
    if (!needle) return allowed;

    return allowed.map((group) => ({
      ...group,
      items: group.items.filter((item) => normalize(`${group.groupTitle} ${item.title} ${item.description}`).includes(needle)),
    })).filter((group) => group.items.length > 0);
  }, [query, can]);

  return (
    <>
      <Box sx={{ display: { xs: 'block', md: 'none' }, p: 2 }}>
        <TextField
          select
          fullWidth
          variant="filled"
          label="Sección"
          value={activeSection}
          onChange={(e) => onSelectSection(e.target.value as SettingsSectionId)}
          InputProps={{ disableUnderline: true, sx: { borderRadius: '6px', bgcolor: 'action.hover' } }}
        >
          {SETTINGS_NAVIGATION_GROUPS.flatMap((group) =>
            group.items.filter((item) => can(item.permission)).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {group.groupTitle} · {item.title}
              </MenuItem>
            ))
          )}
        </TextField>
      </Box>

      <Box sx={{ display: { xs: 'none', md: 'block' }, px: 1.5, pt: 2, pb: 4 }}>
        <TextField
          fullWidth
          size="small"
          variant="filled"
          hiddenLabel
          placeholder="Buscar ajuste"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          inputProps={{ 'aria-label': 'Buscar ajuste' }}
          InputProps={{
            disableUnderline: true,
            sx: { borderRadius: '8px', bgcolor: 'action.hover', height: 40 },
            startAdornment: (
              <InputAdornment position="start">
                <FuseSvgIcon size={18} sx={{ color: 'text.secondary' }}>
                  heroicons-outline:magnifying-glass
                </FuseSvgIcon>
              </InputAdornment>
            ),
          }}
        />

        <Box component="nav" aria-label="Secciones de configuración" sx={{ mt: 0.5 }}>
          {groups.length === 0 && (
            <Typography sx={{ px: 1.5, pt: 2, fontSize: '0.8rem', color: 'text.secondary' }}>Ningún ajuste coincide con "{query.trim()}".</Typography>
          )}
          {groups.map((group) => (
            <Box key={group.groupId} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              <Typography sx={{ px: 1.5, pt: 2, pb: 0.75, fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary' }}>{group.groupTitle}</Typography>
              {group.items.map((item) => (
                <SettingsNavItem
                  key={item.id}
                  item={item}
                  active={item.id === activeSection}
                  count={counts[item.id]}
                  onSelect={() => onSelectSection(item.id)}
                />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </>
  );
}
