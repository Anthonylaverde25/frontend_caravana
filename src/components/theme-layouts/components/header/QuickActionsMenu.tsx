import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Dialog, Box, Typography, alpha } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import useNavigationItems from '@/components/theme-layouts/components/navigation/hooks/useNavigationItems';
import { useGrantedPermissions } from '@/features/access/useCan';
import { satisfies } from '@/core/access/permissions';
import { useAssistantPanel } from '@/ui/assistant/AssistantPanelContext';
import { promptFromNavigationState, XIMON_ROUTE, type XimonPromptNavigationState } from '@/ui/ximon/ximonRoutes';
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
  /** What opens the window, when the frame draws its own; by default the «Acciones rápidas» button. */
  renderTrigger?: (open: () => void) => React.ReactNode;
};

const ASK_XIMON_ID = 'ask-ximon';

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Centered Command Palette (Cmd+K / Ctrl+K / Alt+A) for GANADERO v1.
 * Indexes permission-filtered Quick Actions, main Navigation screens, and Settings sections.
 */
export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({ className = '', renderTrigger }) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const assistantPanel = useAssistantPanel();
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
  const catalog = useMemo(() => {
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
          category: 'Ir a',
          title: item.title ?? item.url ?? '',
          subtitle: groupLabel,
          icon: item.icon ?? 'heroicons-outline:document',
          route: item.url as string,
          color: '#0ea5e9',
          keywords: `${item.url} ${groupLabel} ${item.keywords ?? ''} ${(item.sections ?? []).map((section) => section.title).join(' ')}`,
        };
      });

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

    return { quickActions, navScreens, settingsItems };
  }, [flattenData, granted]);

  const filteredItems = useMemo(() => {
    const { quickActions, navScreens, settingsItems } = catalog;
    const question = searchQuery.trim();
    // Nothing typed: what one came to do goes first.
    if (!question) return [...quickActions, ...navScreens, ...settingsItems];

    const q = normalize(question);
    const matching = (items: HeaderQuickAction[]) =>
      items.filter((item) =>
        normalize(`${item.title} ${item.subtitle} ${item.category} ${item.keywords ?? ''}`).includes(q)
      );
    const ask: HeaderQuickAction = {
      id: ASK_XIMON_ID,
      category: 'Preguntar a XIMON',
      title: `«${question}»`,
      subtitle: 'Abre una consulta con esta pregunta',
      icon: 'lucide:sparkles',
      route: XIMON_ROUTE,
      state: { prompt: question } satisfies XimonPromptNavigationState,
      color: '#8b5cf6',
    };

    return [...matching(navScreens), ask, ...matching(quickActions), ...matching(settingsItems)];
  }, [catalog, searchQuery]);

  const handleQueryChange = (value: string) => {
    setSearchQuery(value);
    setSelectedIndex(0);
  };

  const handleSelectAction = useCallback(
    (action: HeaderQuickAction) => {
      const question = action.id === ASK_XIMON_ID ? promptFromNavigationState(action.state) : null;

      // Beside the screen when the frame has the panel; on XIMON's screens, in the page.
      if (question && assistantPanel && !pathname.startsWith(XIMON_ROUTE)) assistantPanel.ask(question);
      else navigate(action.route, { state: action.state });

      handleClose();
    },
    [navigate, handleClose, assistantPanel, pathname]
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
        handleSelectAction(target);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  return (
    <>
      {renderTrigger ? renderTrigger(handleOpen) : <QuickActionsTrigger open={open} onClick={handleOpen} className={className} />}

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
