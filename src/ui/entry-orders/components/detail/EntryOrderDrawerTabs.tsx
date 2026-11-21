import { Box } from '@mui/material';

export type EntryOrderDrawerTab = 'overview' | 'history';

export interface EntryOrderDrawerTabsProps {
  tab: EntryOrderDrawerTab;
  onChange: (tab: EntryOrderDrawerTab) => void;
  historyCount: number;
}

const TABS: { value: EntryOrderDrawerTab; label: string }[] = [
  { value: 'overview', label: 'Detalle' },
  { value: 'history', label: 'Historial' }
];

/** Pinned tab bar for the entry-order detail drawer, matching the fiscal drawer tab tokens. */
export function EntryOrderDrawerTabs({ tab, onChange, historyCount }: EntryOrderDrawerTabsProps) {
  return (
    <Box
      role="tablist"
      aria-label="Secciones de la orden"
      sx={{
        display: 'flex',
        px: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        flexShrink: 0
      }}
    >
      {TABS.map((t) => (
        <Box
          key={t.value}
          component="button"
          type="button"
          role="tab"
          aria-selected={tab === t.value}
          onClick={() => onChange(t.value)}
          sx={{
            height: 42,
            px: 1.25,
            border: 0,
            borderBottom: '2px solid',
            borderColor: tab === t.value ? 'primary.main' : 'transparent',
            bgcolor: 'transparent',
            fontFamily: 'inherit',
            fontSize: '0.82rem',
            fontWeight: tab === t.value ? 700 : 500,
            color: tab === t.value ? 'primary.main' : 'text.secondary',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            whiteSpace: 'nowrap',
            transition: 'color 150ms ease, border-color 150ms ease',
            '&:hover': {
              color: 'text.primary'
            }
          }}
        >
          {t.label}
          {t.value === 'history' && (
            <Box
              component="span"
              sx={{
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: (theme) => (tab === t.value ? theme.palette.primary.light : theme.palette.action.hover),
                color: (theme) => (tab === t.value ? theme.palette.primary.contrastText : theme.palette.text.secondary),
                borderRadius: '10px',
                px: 0.75,
                py: '1px'
              }}
            >
              {historyCount}
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}

export default EntryOrderDrawerTabs;
