import React, { useEffect, useMemo, useRef } from 'react';
import {
  List,
  Box,
  Typography,
  Divider,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  alpha,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { HeaderQuickAction } from './types';

interface IndexedQuickAction {
  action: HeaderQuickAction;
  flatIndex: number;
}

interface QuickActionsListProps {
  items: HeaderQuickAction[];
  selectedIndex: number;
  onHoverIndex: (index: number) => void;
  onSelectAction: (action: HeaderQuickAction) => void;
}

export const QuickActionsList: React.FC<QuickActionsListProps> = ({
  items,
  selectedIndex,
  onHoverIndex,
  onSelectAction,
}) => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const groupedEntries = useMemo(() => {
    const groups = new Map<string, IndexedQuickAction[]>();
    items.forEach((action, flatIndex) => {
      const bucket = groups.get(action.category) ?? [];
      bucket.push({ action, flatIndex });
      groups.set(action.category, bucket);
    });
    return Array.from(groups.entries());
  }, [items]);

  useEffect(() => {
    const target = itemRefs.current[selectedIndex];
    if (target) {
      target.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (items.length === 0) {
    return (
      <Box sx={{ py: 5, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No se encontraron pantallas ni acciones coincidentes.
        </Typography>
      </Box>
    );
  }

  return (
    <List
      sx={{
        py: 0.5,
        px: 1,
        maxHeight: 380,
        overflowY: 'auto',
      }}
    >
      {groupedEntries.map(([category, entries], groupIndex) => (
        <Box key={category} sx={{ mb: 0.75 }}>
          {groupIndex > 0 && <Divider sx={{ my: 0.75, opacity: 0.6 }} />}
          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 0.5,
              display: 'block',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              fontSize: '0.65rem',
              color: 'text.secondary',
            }}
          >
            {category}
          </Typography>

          {entries.map(({ action, flatIndex }) => {
            const isSelected = flatIndex === selectedIndex;

            return (
              <ListItemButton
                key={action.id}
                ref={(el) => {
                  itemRefs.current[flatIndex] = el;
                }}
                selected={isSelected}
                onMouseEnter={() => onHoverIndex(flatIndex)}
                onClick={() => onSelectAction(action)}
                sx={{
                  borderRadius: '8px',
                  py: 0.75,
                  px: 1.5,
                  my: 0.2,
                  transition: 'background-color 0.12s ease',
                  '&.Mui-selected': {
                    backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.1),
                    '&:hover': {
                      backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.14),
                    },
                  },
                  '&:hover': {
                    backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <Box
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: '7px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: alpha(action.color, 0.12),
                      color: action.color,
                    }}
                  >
                    <FuseSvgIcon size={17}>{action.icon}</FuseSvgIcon>
                  </Box>
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                        {action.title}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: '0.68rem',
                          color: isSelected ? 'primary.main' : 'text.disabled',
                          fontWeight: isSelected ? 600 : 400,
                          flexShrink: 0,
                        }}
                      >
                        {isSelected ? 'Enter ↵' : ''}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        fontSize: '0.72rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {action.subtitle}
                    </Typography>
                  }
                />
              </ListItemButton>
            );
          })}
        </Box>
      ))}
    </List>
  );
};
