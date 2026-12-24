import type { MouseEvent, ReactNode } from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export interface SectionTab<K extends string> {
  value: K;
  label: string;
  icon?: string;
  /** Counter beside the label; empty or undefined shows none. */
  count?: number | string;
  /** The counter is work left to do, so it stands out even when the tab is not the active one. */
  pending?: boolean;
  /** After the label: the chevron of a tab that opens a menu. */
  endIcon?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

interface SectionTabsProps<K extends string> {
  value: K;
  tabs: SectionTab<K>[];
  onChange: (value: K) => void;
  ariaLabel: string;
  /** What hangs from the tabs, such as the menu of one of them. */
  children?: ReactNode;
}

function counterColor(selected: boolean, pending: boolean) {
  if (pending) return { bgcolor: 'tone.attention.soft', color: 'tone.attention.main' };
  if (selected) return { bgcolor: 'primary.soft', color: 'primary.main' };
  return { bgcolor: 'tone.neutral.soft', color: 'tone.neutral.main' };
}

/**
 * The tabs of a screen, in the `subHeader` slot of ViewLayout: flush with the header line, 44px
 * high, the active one in the action colour of the theme.
 */
export default function SectionTabs<K extends string>({ value, tabs, onChange, ariaLabel, children }: SectionTabsProps<K>) {
  return (
    <Box sx={{ width: '100%', borderBottom: 1, borderColor: 'divider', mb: '-1px' }}>
      <Tabs
        value={value}
        onChange={(_, next: K) => onChange(next)}
        aria-label={ariaLabel}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{
          width: '100%',
          minHeight: 44,
          p: 0,
          bgcolor: 'transparent',
          borderRadius: 0,
          '& .MuiTabs-flexContainer': { gap: { xs: 1, sm: 3 } },
          // The theme draws the tabs as a pill; a section is a line under its name.
          '& .MuiTabs-indicator': { top: 'auto', minHeight: 0, height: 2, bgcolor: 'primary.main', border: 0, borderRadius: 0, zIndex: 2 },
          '& .MuiTab-root': {
            minHeight: 44,
            minWidth: 'auto',
            py: 1.25,
            px: { xs: 1.5, sm: 0.5 },
            borderRadius: 0,
            fontSize: 'data',
            fontWeight: 500,
            color: 'text.secondary',
            '&:hover': { color: 'text.primary' },
            '&.Mui-selected': { color: 'primary.main', fontWeight: 600 },
            '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 }
          }
        }}
      >
        {tabs.map((tab) => {
          const selected = tab.value === value;
          const hasCount = tab.count !== undefined && tab.count !== '';
          return (
            <Tab
              key={tab.value}
              value={tab.value}
              onClick={tab.onClick}
              label={
                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                  {tab.icon && <FuseSvgIcon size={18}>{tab.icon}</FuseSvgIcon>}
                  {tab.label}
                  {hasCount && (
                    <Box
                      component="span"
                      sx={{
                        minWidth: 20,
                        px: 0.75,
                        borderRadius: '10px',
                        fontSize: 'min',
                        fontWeight: 600,
                        lineHeight: '20px',
                        textAlign: 'center',
                        ...counterColor(selected, tab.pending ?? false)
                      }}
                    >
                      {tab.count}
                    </Box>
                  )}
                  {tab.endIcon && <FuseSvgIcon size={16}>{tab.endIcon}</FuseSvgIcon>}
                </Box>
              }
            />
          );
        })}
      </Tabs>
      {children}
    </Box>
  );
}
