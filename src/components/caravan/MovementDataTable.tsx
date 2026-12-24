import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import CaravanTagLink from 'src/components/caravan/CaravanTagLink';
import { CaravanMovement } from '@/core/caravans/domain/entities/CaravanMovement';
import MovementToolbar from './MovementToolbar';

interface MovementDataTableProps {
  data: CaravanMovement[];
  isLoading?: boolean;
  onCaravanClick?: (identification: string) => void;
}

const TYPE_CONFIG: Record<
  string,
  {
    label: string;
    icon: string;
    color: 'success' | 'primary' | 'warning' | 'default';
  }
> = {
  ENTRY: {
    label: 'Entrada',
    icon: 'heroicons-outline:arrow-down-circle',
    color: 'success',
  },
  TRANSFER: {
    label: 'Transferencia',
    icon: 'heroicons-outline:arrows-right-left',
    color: 'primary',
  },
  EXIT: {
    label: 'Salida',
    icon: 'heroicons-outline:arrow-up-circle',
    color: 'warning',
  },
  SALE: {
    label: 'Venta',
    icon: 'heroicons-outline:banknotes',
    color: 'warning',
  },
  TRANSFER_VOID: {
    label: 'Paso deshecho',
    icon: 'heroicons-outline:arrow-uturn-left',
    color: 'primary',
  },
  SALE_VOID: {
    label: 'Venta anulada',
    icon: 'heroicons-outline:arrow-uturn-left',
    color: 'primary',
  },
  DEATH: {
    label: 'Muerte',
    icon: 'heroicons-outline:x-circle',
    color: 'default',
  },
  ORIGIN: {
    label: 'Origen',
    icon: 'heroicons-outline:home',
    color: 'default',
  },
};

/**
 * MovementDataTable Component
 * Canonical spreadsheet-style datatable for caravan movements matching ExternalBatchAssignmentView pattern.
 */
export default function MovementDataTable({
  data = [],
  isLoading = false,
  onCaravanClick,
}: MovementDataTableProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const headerBg = theme.palette.background.default;
  const zebraBg = alpha(theme.palette.text.primary, 0.02);
  const headerBorder = theme.palette.divider;
  const bodyBorder = theme.palette.divider;

  const headerCellStyle = {
    py: 1.5,
    px: 1.5,
    fontSize: 'support',
    fontWeight: 600,
    color: 'text.secondary',
    borderBottom: '1px solid',
    borderRight: '1px solid',
    borderColor: headerBorder,
    whiteSpace: 'nowrap' as const,
    bgcolor: headerBg,
  };

  const bodyCellStyle = {
    px: 1.5,
    py: 1.1,
    borderRight: '1px solid',
    borderBottom: '1px solid',
    borderColor: bodyBorder,
  };

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);

  // Reset page when filters change
  useEffect(() => {
    setPage(0);
  }, [searchTerm, selectedType]);

  // Filtering
  const filteredData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return data.filter((item) => {
      // Filter by type
      if (selectedType !== 'ALL' && item.type !== selectedType) {
        return false;
      }

      // Filter by search term
      if (term !== '') {
        const matchesIdentification = item.identification?.toLowerCase().includes(term);
        const matchesRenspa = item.renspa?.toLowerCase().includes(term);
        const matchesType = item.type?.toLowerCase().includes(term);
        const matchesObs = item.observations?.toLowerCase().includes(term);
        return matchesIdentification || matchesRenspa || matchesType || matchesObs;
      }

      return true;
    });
  }, [data, searchTerm, selectedType]);

  // Pagination
  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box className="w-full">
      {/* Barra de Filtros Canónica */}
      <MovementToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        totalCount={filteredData.length}
      />

      {/* Contenedor de Tabla Fiori / Canónico */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: theme.palette.divider,
          borderRadius: '4px',
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        <TableContainer sx={{ maxHeight: 'calc(var(--page-height, 100vh) - 330px)' }}>
          <Table stickyHeader size="small" sx={{ minWidth: 950, borderCollapse: 'collapse' }}>
            <TableHead>
              {/* Fila 1: Bandas de Agrupación de Cabecera */}
              <TableRow>
                <TableCell
                  colSpan={3}
                  align="center"
                  sx={{
                    bgcolor: headerBg,
                    color: 'text.secondary',
                    fontWeight: 600,
                    fontSize: 'support',
                    borderBottom: '1px solid',
                    borderRight: '1px solid',
                    borderColor: headerBorder,
                    py: 1,
                  }}
                >
                  Identificación y Evento
                </TableCell>
                <TableCell
                  colSpan={2}
                  align="center"
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, isDark ? 0.09 : 0.05),
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: 'support',
                    borderBottom: '1px solid',
                    borderRight: '1px solid',
                    borderColor: headerBorder,
                    py: 1,
                  }}
                >
                  Trazabilidad y Ubicación
                </TableCell>
                <TableCell
                  colSpan={1}
                  align="center"
                  sx={{
                    bgcolor: headerBg,
                    color: 'text.secondary',
                    fontWeight: 600,
                    fontSize: 'support',
                    borderBottom: '1px solid',
                    borderColor: headerBorder,
                    py: 1,
                  }}
                >
                  Detalle y Auditoría
                </TableCell>
              </TableRow>

              {/* Fila 2: Columnas Específicas */}
              <TableRow>
                <TableCell sx={{ ...headerCellStyle, width: 50, textAlign: 'center' }}>
                  #
                </TableCell>
                <TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>
                  Caravana
                </TableCell>
                <TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>
                  Tipo Evento
                </TableCell>
                <TableCell sx={{ ...headerCellStyle, minWidth: 150 }}>
                  Fecha
                </TableCell>
                <TableCell sx={{ ...headerCellStyle, minWidth: 190 }}>
                  RENSPA / Origen
                </TableCell>
                <TableCell sx={{ ...headerCellStyle, minWidth: 260, borderRight: 0 }}>
                  Observaciones / Detalle
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedRows.map((movement, index) => {
                const config = TYPE_CONFIG[movement.type] || TYPE_CONFIG.TRANSFER;
                const rowBg = index % 2 === 1 ? zebraBg : 'inherit';

                return (
                  <TableRow
                    key={movement.id || `${movement.identification}-${movement.movementDate}-${index}`}
                    hover
                    sx={{
                      bgcolor: rowBg,
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {/* Index */}
                    <TableCell
                      sx={{
                        ...bodyCellStyle,
                        textAlign: 'center',
                        color: 'text.secondary',
                        fontSize: 'data',
                        fontWeight: 600,
                      }}
                    >
                      {page * rowsPerPage + index + 1}
                    </TableCell>

                    {/* Caravana */}
                    <TableCell sx={bodyCellStyle}>
                      {movement.identification ? (
                        <CaravanTagLink
                          label={`#${movement.identification}`}
                          subtitle="Ver detalle →"
                          tooltip="Ver detalle de la caravana"
                          onClick={() => onCaravanClick?.(movement.identification)}
                        />
                      ) : (
                        <Typography
                          component="span"
                          sx={{
                            fontVariantNumeric: 'tabular-nums',
                            fontWeight: 600,
                            color: 'text.disabled',
                            fontSize: 'data',
                          }}
                        >
                          #N/A
                        </Typography>
                      )}
                    </TableCell>

                    {/* Tipo Evento */}
                    <TableCell sx={bodyCellStyle}>
                      <Chip
                        size="small"
                        icon={
                          <FuseSvgIcon size={15} color="inherit">
                            {config.icon}
                          </FuseSvgIcon>
                        }
                        label={config.label}
                        color={config.color}
                        variant={config.color === 'default' ? 'filled' : 'outlined'}
                        sx={{
                          fontWeight: 600,
                          fontSize: 'min',
                          height: 24,
                          letterSpacing: '0.02em',
                        }}
                      />
                    </TableCell>

                    {/* Fecha */}
                    <TableCell sx={bodyCellStyle}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FuseSvgIcon size={14} color="disabled">
                          heroicons-outline:calendar
                        </FuseSvgIcon>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            fontSize: 'support',
                            color: 'text.primary',
                          }}
                        >
                          {movement.movementDate || '-'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* RENSPA / Origen */}
                    <TableCell sx={bodyCellStyle}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FuseSvgIcon size={14} color="disabled">
                          heroicons-outline:map-pin
                        </FuseSvgIcon>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            fontSize: 'support',
                            color: 'text.secondary',
                          }}
                        >
                          {movement.renspa || 'NO_DEFINIDO'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Observaciones */}
                    <TableCell sx={{ ...bodyCellStyle, borderRight: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          color: movement.observations ? 'text.secondary' : 'text.disabled',
                          fontStyle: movement.observations ? 'italic' : 'normal',
                          fontSize: 'support',
                        }}
                      >
                        {movement.observations || '-'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}

              {/* Empty state */}
              {paginatedRows.length === 0 && !isLoading && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}
                  >
                    <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'center' }}>
                      <FuseSvgIcon size={36} color="disabled">
                        heroicons-outline:magnifying-glass
                      </FuseSvgIcon>
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      No se encontraron movimientos registrados
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Intente modificar el término de búsqueda o seleccione otro tipo de movimiento.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Paginación nativa MUI */}
        <TablePagination
          rowsPerPageOptions={[10, 15, 25, 50]}
          component="div"
          count={filteredData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
          }
          sx={{
            borderTop: '1px solid',
            borderColor: theme.palette.divider,
            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
              fontSize: 'support',
              color: 'text.secondary',
            },
          }}
        />
      </Paper>
    </Box>
  );
}
