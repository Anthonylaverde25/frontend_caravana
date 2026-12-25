import React, { useState } from 'react';
import {
  Paper,
  Box,
  Stack,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Tooltip,
  IconButton
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import CaravanDetailDrawer from 'src/components/caravan/CaravanDetailDrawer';
import { getDaysLeft, getRiskDetails, getStageLabel } from '../list/gestationListUtils';

// Caravan interface matches the structure used in dashboard
interface Caravan {
  id: number;
  identification: string;
  category: string | null;
  batch_name: string | null;
  active_gestation: {
    gestation_stage?: string;
    estimated_due_date?: string | null;
  } | null;
}

interface GestationActiveGroupedListProps {
  groupedAnimals: Record<string, Caravan[]>;
  filteredAnimals: Caravan[];
  gestatingCaravans: Caravan[];
  isDark: boolean;
  navigate: (path: string) => void;
}

export default function GestationActiveGroupedList({
  groupedAnimals,
  filteredAnimals,
  gestatingCaravans,
  navigate
}: GestationActiveGroupedListProps) {
  const theme = useTheme();
  const [viewing, setViewing] = useState<Caravan | null>(null);

  return (
    <Paper
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: '4px',
        overflow: 'hidden',
        bgcolor: 'background.paper'
      }}
    >
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'background.default'
        }}
      >
        <Stack>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Monitoreo de Vientres Gestantes
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Registros filtrados: {filteredAnimals.length} de {gestatingCaravans.length}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={() => navigate('/gestation/list')}
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:list-bullet</FuseSvgIcon>}
            sx={{
              textTransform: 'none',
              py: 0.5,
              px: 1.5,
              fontSize: 'min',
              borderRadius: '4px'
            }}
          >
            Ver Listado Completo
          </Button>
        </Stack>
      </Box>

      <TableContainer sx={{ maxHeight: 500 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
              >
                Caravana
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
              >
                Categoría
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
              >
                Lote Actual
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
                align="center"
              >
                Estadio Preñez
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
                align="center"
              >
                Parto Estimado (FPP)
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
                align="right"
              >
                Restante
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
              >
                Riesgo
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  fontSize: 'support',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  py: 1.5
                }}
                align="center"
              >
                Acción
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Object.keys(groupedAnimals).length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    No se encontraron caravanas que coincidan con los filtros.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              Object.entries(groupedAnimals).map(([batchName, groupList]) => (
                <React.Fragment key={batchName}>
                  {/* Batch Header Row */}
                  <TableRow
                    sx={{
                      bgcolor: 'primary.soft'
                    }}
                  >
                    <TableCell
                      colSpan={8}
                      sx={{
                        py: 1.5,
                        borderLeft: `4px solid ${theme.palette.primary.main}`,
                        fontWeight: 600
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <FuseSvgIcon size={18} sx={{ color: 'primary.main' }}>
                          heroicons-outline:circle-stack
                        </FuseSvgIcon>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Lote: {batchName} ({groupList.length} vientres)
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  {/* Animals in this Batch */}
                  {groupList.map((row) => {
                    const activeGestation = row.active_gestation;
                    const daysLeft = getDaysLeft(activeGestation?.estimated_due_date);
                    const riskInfo = getRiskDetails(row.category, daysLeft);

                    return (
                      <TableRow
                        key={row.id}
                        hover
                        sx={{
                          '&:last-child td, &:last-child th': { borderBottom: 1, borderColor: 'divider' }
                        }}
                      >
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            color: 'primary.main',
                            fontVariantNumeric: 'tabular-nums',
                            fontSize: 'data'
                          }}
                        >
                          {row.identification}
                        </TableCell>
                        <TableCell sx={{ fontSize: 'data', py: 1 }}>
                          {row.category || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: 'data', py: 1 }}>
                          {row.batch_name || 'Sin Lote'}
                        </TableCell>
                        <TableCell align="center" sx={{ py: 1 }}>
                          <Chip
                            label={getStageLabel(activeGestation?.gestation_stage) ?? '-'}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              height: 18,
                              fontSize: 'min',
                              bgcolor:
                                activeGestation?.gestation_stage === 'head'
                                  ? 'tone.done.soft'
                                  : activeGestation?.gestation_stage === 'body'
                                  ? 'tone.attention.soft'
                                  : 'tone.danger.soft',
                              color:
                                activeGestation?.gestation_stage === 'head'
                                  ? 'tone.done.main'
                                  : activeGestation?.gestation_stage === 'body'
                                  ? 'tone.attention.main'
                                  : 'tone.danger.main',
                              border: 1,
                              borderColor:
                                activeGestation?.gestation_stage === 'head'
                                  ? 'tone.done.main'
                                  : activeGestation?.gestation_stage === 'body'
                                  ? 'tone.attention.main'
                                  : 'tone.danger.main'
                            }}
                          />
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'data', py: 1 }}
                        >
                          {activeGestation?.estimated_due_date || '-'}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ fontWeight: 600, fontSize: 'data', py: 1 }}
                        >
                          {daysLeft !== null ? `${daysLeft} d` : '-'}
                        </TableCell>
                        <TableCell sx={{ py: 1 }}>
                          <Chip
                            label={riskInfo.label}
                            size="small"
                            variant="outlined"
                            sx={{
                              fontWeight: 600,
                              height: 18,
                              fontSize: 'min',
                              color:
                                riskInfo.risk === 'High'
                                  ? 'error.main'
                                  : riskInfo.risk === 'Medium'
                                  ? 'warning.main'
                                  : 'success.main',
                              borderColor:
                                riskInfo.risk === 'High'
                                  ? 'error.light'
                                  : riskInfo.risk === 'Medium'
                                  ? 'warning.light'
                                  : 'success.light',
                              bgcolor:
                                riskInfo.risk === 'High'
                                  ? 'tone.danger.soft'
                                  : riskInfo.risk === 'Medium'
                                  ? 'tone.attention.soft'
                                  : 'tone.done.soft',
                              borderRadius: '2px'
                            }}
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ py: 0.5 }}>
                          <Tooltip title="Ver ficha">
                            <IconButton size="small" color="primary" sx={{ p: 0.25 }} onClick={() => setViewing(row)}>
                              <FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </React.Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <CaravanDetailDrawer
        open={viewing !== null}
        onClose={() => setViewing(null)}
        caravanId={viewing?.id ?? null}
        caravanIdentification={viewing?.identification ?? null}
      />
    </Paper>
  );
}
