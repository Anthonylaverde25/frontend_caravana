import React from 'react';
import {
  Paper,
  Stack,
  TextField,
  InputAdornment,
  Box,
  Button,
  Typography,
  Divider,
  alpha,
  useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type PreServiceFilterStatus = 'ALL' | 'APT' | 'IN_TREATMENT' | 'UNFIT' | 'PENDING_EVALUATION';

export type PreServiceLabFilter =
  | 'ALL'
  | 'PENDING_SCRAPE'
  | 'PENDING_SEROLOGY'
  | 'PENDING_ANY'
  | 'CLEARED';

interface PreServiceFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: PreServiceFilterStatus;
  onStatusFilterChange: (status: PreServiceFilterStatus) => void;
  labFilter: PreServiceLabFilter;
  onLabFilterChange: (lab: PreServiceLabFilter) => void;
  totalCount: number;
  aptCount: number;
  inTreatmentCount: number;
  unfitCount: number;
  pendingCount: number;
  pendingScrapeCount: number;
  pendingSerologyCount: number;
  pendingAnyLabCount: number;
  clearedLabCount: number;
}

export const PreServiceFilterBar: React.FC<PreServiceFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  labFilter,
  onLabFilterChange,
  totalCount,
  aptCount,
  inTreatmentCount,
  unfitCount,
  pendingCount,
  pendingScrapeCount,
  pendingSerologyCount,
  pendingAnyLabCount,
  clearedLabCount,
}) => {
  const theme = useTheme();

  const activeColor = theme.palette.primary.main;
  const successColor = theme.palette.tone.done.main;
  const warningColor = theme.palette.tone.attention.main;
  const errorColor = theme.palette.tone.danger.main;

  const scrapeColor = theme.palette.tone.attention.main;
  const serologyColor = theme.palette.primary.main;

  const statusItems: { id: PreServiceFilterStatus; label: string; count: number; color?: string }[] = [
    { id: 'ALL', label: 'Todos', count: totalCount },
    { id: 'APT', label: 'Aptos', count: aptCount, color: successColor },
    { id: 'IN_TREATMENT', label: 'En Tratamiento', count: inTreatmentCount, color: warningColor },
    { id: 'UNFIT', label: 'Rechazo / Descarte', count: unfitCount, color: errorColor },
    { id: 'PENDING_EVALUATION', label: 'Pend. Físico', count: pendingCount },
  ];

  const labItems: { id: PreServiceLabFilter; label: string; count: number; color: string; badge?: string }[] = [
    { id: 'ALL', label: 'Todos los Toros', count: totalCount, color: activeColor },
    { id: 'PENDING_SCRAPE', label: 'Pend. Raspaje ETS', count: pendingScrapeCount, color: scrapeColor },
    { id: 'PENDING_SEROLOGY', label: 'Pend. Serología Sangre', count: pendingSerologyCount, color: serologyColor },
    { id: 'PENDING_ANY', label: 'Cualquier Lab Pendiente', count: pendingAnyLabCount, color: warningColor },
    { id: 'CLEARED', label: 'Lab Negativo / Limpio', count: clearedLabCount, color: successColor },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
      }}
    >
      <Stack spacing={1.75}>
        {/* Top Row: Search Input + General Status Filters */}
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', lg: 'center' }}
          spacing={1.5}
        >
          {/* Search Input */}
          <TextField
            size="small"
            placeholder="Buscar por caravana, aplomos o notas..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{
              flexGrow: 1,
              maxWidth: { lg: 380 },
              '& .MuiOutlinedInput-root': {
                borderRadius: '6px',
                fontSize: 'data',
                bgcolor: 'background.default',
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FuseSvgIcon size={18} color="action">
                    heroicons-outline:magnifying-glass
                  </FuseSvgIcon>
                </InputAdornment>
              ),
            }}
          />

          {/* General Status Segmented Pills */}
          <Box
            sx={{
              display: 'inline-flex',
              maxWidth: '100%',
              scrollbarWidth: 'none',
              // What does not fit slides; a button never shrinks over the next one.
              '& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
              alignItems: 'center',
              gap: 0.25,
              p: 0.25,
              borderRadius: '8px',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default',
              overflowX: 'auto',
            }}
          >
            {statusItems.map((item) => {
              const isSelected = statusFilter === item.id;
              const buttonColor = item.color && isSelected ? item.color : activeColor;

              return (
                <Button
                  key={item.id}
                  size="small"
                  onClick={() => onStatusFilterChange(item.id)}
                  sx={{
                    minWidth: 0,
                    px: 1.25,
                    height: 26,
                    borderRadius: '6px',
                    fontSize: 'min',
                    fontWeight: isSelected ? 600 : 500,
                    textTransform: 'none',
                    lineHeight: 1.2,
                    color: isSelected
                      ? buttonColor
                      : 'text.secondary',
                    bgcolor: isSelected ? alpha(buttonColor, 0.12) : 'transparent',
                    '&:hover': {
                      bgcolor: isSelected
                        ? alpha(buttonColor, 0.16)
                        : 'action.hover',
                    },
                    transition: 'background-color 160ms ease, color 160ms ease',
                  }}
                >
                  {item.label} ({item.count})
                </Button>
              );
            })}
          </Box>
        </Stack>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* Bottom Row: Laboratory & Biological Sampling Dedicated Filters */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1.25}
          flexWrap="wrap"
          useFlexGap
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FuseSvgIcon size={16} color="action">
              heroicons-outline:beaker
            </FuseSvgIcon>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: 'min',
                color: 'text.secondary',
              }}
            >
              Filtro de Laboratorio:
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'inline-flex',
              overflowX: 'auto',
              maxWidth: '100%',
              scrollbarWidth: 'none',
              // What does not fit slides; a button never shrinks over the next one.
              '& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
              alignItems: 'center',
              gap: 0.5,
              p: 0.25,
              borderRadius: '8px',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default',
              flexWrap: 'wrap',
            }}
          >
            {labItems.map((item) => {
              const isSelected = labFilter === item.id;
              const pillColor = item.color;

              return (
                <Button
                  key={item.id}
                  size="small"
                  onClick={() => onLabFilterChange(item.id)}
                  sx={{
                    minWidth: 0,
                    px: 1.25,
                    height: 24,
                    borderRadius: '5px',
                    fontSize: 'min',
                    fontWeight: isSelected ? 600 : 500,
                    textTransform: 'none',
                    lineHeight: 1.1,
                    color: isSelected
                      ? pillColor
                      : 'text.secondary',
                    bgcolor: isSelected ? alpha(pillColor, 0.14) : 'transparent',
                    border: isSelected ? `1px solid ${alpha(pillColor, 0.35)}` : '1px solid transparent',
                    '&:hover': {
                      bgcolor: isSelected
                        ? alpha(pillColor, 0.2)
                        : 'action.hover',
                    },
                    transition: 'all 160ms ease',
                  }}
                >
                  {item.label} ({item.count})
                </Button>
              );
            })}
          </Box>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default PreServiceFilterBar;
