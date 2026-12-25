import React from 'react';
import {
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Typography,
  Chip,
  Box,
  useTheme,
} from '@mui/material';
import { HistoricalLabSample } from '@/core/pre-service/domain/BullClinicalHistory';

interface BullLabSamplesHistoryTableProps {
  samples: HistoricalLabSample[];
}

export const BullLabSamplesHistoryTable: React.FC<BullLabSamplesHistoryTableProps> = ({ samples }) => {
  const theme = useTheme();

  if (!samples || samples.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: '8px', border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          No hay muestras de laboratorio registradas para este reproductor.
        </Typography>
      </Paper>
    );
  }

  const headerCellStyle = {
    fontWeight: 600,
    fontSize: 'support',
    color: 'text.secondary',
    bgcolor: 'background.default',
    py: 1.25,
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'NEGATIVE_CLEARED':
        return {
          label: 'Negativo (limpio)',
          bgcolor: theme.palette.tone.done.soft,
          color: theme.palette.tone.done.main,
        };
      case 'POSITIVE_DETECTED':
        return {
          label: 'Positivo (detectado)',
          bgcolor: theme.palette.tone.danger.soft,
          color: theme.palette.tone.danger.main,
        };
      case 'PENDING_RESULTS':
      default:
        return {
          label: 'Pendiente resultado',
          bgcolor: theme.palette.tone.attention.soft,
          color: theme.palette.tone.attention.main,
        };
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Historial de Muestreos y Protocolos de Laboratorio
        </Typography>
      </Box>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={headerCellStyle}>Fecha de Muestra</TableCell>
            <TableCell sx={headerCellStyle}>Tipo de Muestra</TableCell>
            <TableCell sx={headerCellStyle}>Ronda</TableCell>
            <TableCell sx={headerCellStyle}>Tubo Rotulado</TableCell>
            <TableCell sx={headerCellStyle}>Protocolo Oficial</TableCell>
            <TableCell sx={headerCellStyle}>Fecha de Informe</TableCell>
            <TableCell sx={headerCellStyle}>Resultado Analítico</TableCell>
            <TableCell sx={headerCellStyle}>Patógeno Asociado</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {samples.map((sample) => {
            const isScrape = sample.sample_type === 'PREPUCE_SCRAPE';
            const chip = getStatusChip(sample.status);

            return (
              <TableRow key={sample.id} hover>
                <TableCell sx={{ fontWeight: 600, fontSize: 'data' }}>
                  {sample.sample_date}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={isScrape ? 'Raspaje Prepucial (ETS)' : 'Serología Sangre (BPA)'}
                    sx={{
                      fontSize: 'min',
                      fontWeight: 600,
                      height: 22,
                      bgcolor: isScrape ? 'tone.attention.soft' : 'primary.soft',
                      color: isScrape ? 'tone.attention.main' : 'primary.main',
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data', fontWeight: 600 }}>
                  Ronda {sample.sample_round}
                </TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'data' }}>
                  {sample.tube_number || '-'}
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {sample.protocol_number || 'En proceso'}
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {sample.result_date || '-'}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={chip.label}
                    sx={{
                      fontWeight: 600,
                      fontSize: 'min',
                      height: 22,
                      bgcolor: chip.bgcolor,
                      color: chip.color,
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {sample.pathogen_name || '-'}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
};

export default BullLabSamplesHistoryTable;
