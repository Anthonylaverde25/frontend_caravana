import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Dialog, Box, Typography, alpha } from '@mui/material';
import { useNavigate } from 'react-router';
import useNavigationItems from '@/components/theme-layouts/components/navigation/hooks/useNavigationItems';
import { useGrantedPermissions } from '@/features/access/useCan';
import { Permission, satisfies } from '@/core/access/permissions';
import { SETTINGS_NAVIGATION_GROUPS, settingsSectionPath } from '@/ui/settings/config/settingsNavigation';
import {
  HeaderQuickAction,
  QUICK_ACTIONS_REGISTRY,
  QuickActionsTrigger,
  QuickActionsSearchBar,
  QuickActionsList,
} from './quick-actions';

export type { HeaderQuickAction };

export type QuickActionsMenuProps = {
  className?: string;
};

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Centered Command Palette (Cmd+K / Ctrl+K / Alt+A) for GANADERO v1.
 * Indexes permission-filtered Quick Actions, main Navigation screens, and Settings sections.
 */
export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({ className = '' }) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const granted = useGrantedPermissions();
  const { flattenData } = useNavigationItems();

  const handleOpen = () => {
    setSearchQuery('');
    setSelectedIndex(0);
    setOpen(true);
  };

  const handleClose = useCallback(() => {
    setOpen(false);
    setSearchQuery('');
    setSelectedIndex(0);
  }, []);

  // Global keyboard shortcuts: Cmd+K / Ctrl+K and legacy Alt+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrlK = (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k';
      const isAltA = e.altKey && !e.metaKey && !e.ctrlKey && e.code === 'KeyA';

      if (isCmdOrCtrlK || isAltA) {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) return false;
          setSearchQuery('');
          setSelectedIndex(0);
          return true;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Build permission-filtered Command Palette catalog
  const allItems = useMemo<HeaderQuickAction[]>(() => {
    const quickActions = QUICK_ACTIONS_REGISTRY.filter((action) =>
      satisfies(granted, action.permission)
    );

    const groupTitles = new Map(
      flattenData
        .filter((item) => (item.type === 'group' || item.type === 'collapse') && item.title)
        .map((group) => [group.order, group.title as string])
    );

    const navScreens: HeaderQuickAction[] = flattenData
      .filter((item) => item.type === 'item' && Boolean(item.url) && item.hasPermission)
      .map((item) => {
        const parentOrder = item.order.includes('.')
          ? item.order.substring(0, item.order.lastIndexOf('.'))
          : '';
        const groupLabel = groupTitles.get(parentOrder) ?? 'Inicio';

        return {
          id: `nav-${item.id}`,
          category: 'Ir a pantalla',
          title: item.title ?? item.url ?? '',
          subtitle: groupLabel,
          icon: item.icon ?? 'heroicons-outline:document',
          route: item.url as string,
          color: '#0ea5e9',
          keywords: `${item.url} ${groupLabel}`,
        };
      });

    const homeSubScreens: HeaderQuickAction[] = (
      [
        {
          id: 'nav-home-dashboard',
          category: 'Ir a pantalla',
          title: 'Dashboard',
          subtitle: 'Inicio',
          icon: 'heroicons-outline:squares-2x2',
          route: '/dashboard',
          color: '#0ea5e9',
          keywords: '/dashboard inicio tablero indicadores kpi',
        },
        {
          id: 'nav-home-tasks',
          category: 'Ir a pantalla',
          title: 'Tareas',
          subtitle: 'Inicio',
          icon: 'heroicons-outline:check-circle',
          route: '/tasks',
          color: '#0ea5e9',
          keywords: '/tasks inicio tareas pendientes urgentes',
        },
        {
          id: 'nav-home-paddocks',
          category: 'Ir a pantalla',
          title: 'Potreros',
          subtitle: 'Inicio',
          icon: 'heroicons-outline:map',
          route: '/paddocks',
          color: '#0ea5e9',
          keywords: '/paddocks inicio potreros lotes rotacion pasturas',
          permission: Permission.HERD_BATCHES_VIEW,
        },
      ] as HeaderQuickAction[]
    ).filter((item) => satisfies(granted, item.permission));

    const settingsItems: HeaderQuickAction[] = SETTINGS_NAVIGATION_GROUPS.flatMap((group) =>
      group.items
        .filter((section) => satisfies(granted, section.permission))
        .map((section) => ({
          id: `settings-${section.id}`,
          category: 'Configuración' as const,
          title: section.title,
          subtitle: `${group.groupTitle} · ${section.description}`,
          icon: section.icon,
          route: settingsSectionPath(section.id),
          color: '#64748b',
          keywords: `configuracion settings ${group.groupTitle} ${section.id}`,
        }))
    );

    return [...quickActions, ...navScreens, ...homeSubScreens, ...settingsItems];
  }, [flattenData, granted]);

  const filteredItems = useMemo(() => {
    const q = normalize(searchQuery.trim());
    if (!q) return allItems;

    return allItems.filter((item) => {
      const haystack = normalize(
        `${item.title} ${item.subtitle} ${item.category} ${item.keywords ?? ''}`
      );
      return haystack.includes(q);
    });
  }, [allItems, searchQuery]);

  const handleQueryChange = (value: string) => {
    setSearchQuery(value);
    setSelectedIndex(0);
  };

  const handleSelectAction = useCallback(
    (route: string) => {
      navigate(route);
      handleClose();
    },
    [navigate, handleClose]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredItems[selectedIndex];
      if (target) {
        handleSelectAction(target.route);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  return (
    <>
      <QuickActionsTrigger open={open} onClick={handleOpen} className={className} />

      <Dialog
        id="command-palette-dialog"
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-container': {
            alignItems: 'flex-start',
            pt: { xs: 6, sm: '12vh' },
          },
        }}
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: 1,
            border: (theme) => `1px solid ${theme.palette.divider}`,
            bgcolor: 'background.paper',
            overflow: 'hidden',
          },
        }}
      >
        <QuickActionsSearchBar
          value={searchQuery}
          onChange={handleQueryChange}
          onKeyDown={handleInputKeyDown}
        />

        <QuickActionsList
          items={filteredItems}
          selectedIndex={selectedIndex}
          onHoverIndex={setSelectedIndex}
          onSelectAction={handleSelectAction}
        />

        <Box
          sx={{
            px: 2,
            py: 1,
            borderTop: (theme) => `1px solid ${theme.palette.divider}`,
            bgcolor: (theme) => alpha(theme.palette.action.hover, 0.35),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
            ↑↓ navegar · Enter abrir · Esc cerrar
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
            {filteredItems.length} resultados
          </Typography>
        </Box>
      </Dialog>
    </>
  );
};

export default QuickActionsMenu;
