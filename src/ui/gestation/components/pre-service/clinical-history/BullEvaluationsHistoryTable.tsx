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
} from '@mui/material';
import { HistoricalEvaluation } from '@/core/pre-service/domain/BullClinicalHistory';

interface BullEvaluationsHistoryTableProps {
  evaluations: HistoricalEvaluation[];
}

export const BullEvaluationsHistoryTable: React.FC<BullEvaluationsHistoryTableProps> = ({ evaluations }) => {

  if (!evaluations || evaluations.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: '8px', border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          No hay evaluaciones andrológicas registradas para este reproductor.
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
          Historial de Evaluaciones Andrológicas y Examen Físico en Manga
        </Typography>
      </Box>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={headerCellStyle}>Fecha de Manga</TableCell>
            <TableCell sx={headerCellStyle}>Circ. Escrotal (CE)</TableCell>
            <TableCell sx={headerCellStyle}>Cond. Corporal (CC)</TableCell>
            <TableCell sx={headerCellStyle}>Líbido</TableCell>
            <TableCell sx={headerCellStyle}>Aplomos &amp; Locomoción</TableCell>
            <TableCell sx={headerCellStyle}>Dictamen en Manga</TableCell>
            <TableCell sx={headerCellStyle}>Observaciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {evaluations.map((evalItem) => {
            const isCeOk = evalItem.scrotal_circumference_cm !== null && evalItem.scrotal_circumference_cm >= 28.0;

            return (
              <TableRow key={evalItem.id} hover>
                <TableCell sx={{ fontWeight: 600, fontSize: 'data' }}>
                  {evalItem.last_evaluation_date}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={evalItem.scrotal_circumference_cm !== null ? `${evalItem.scrotal_circumference_cm} cm` : 'S/D'}
                    sx={{
                      fontWeight: 600,
                      fontSize: 'min',
                      height: 22,
                      bgcolor: isCeOk ? ('tone.done.soft') : ('tone.danger.soft'),
                      color: isCeOk ? ('tone.done.main') : ('tone.danger.main'),
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data', fontWeight: 600 }}>
                  {evalItem.body_condition_score !== null ? `CC ${evalItem.body_condition_score.toFixed(1)}` : 'S/D'}
                </TableCell>
                <TableCell sx={{ fontSize: 'data' }}>
                  {evalItem.libido}
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {evalItem.aplomo_notes || 'Correctos'}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={evalItem.status}
                    sx={{
                      fontWeight: 600,
                      fontSize: 'min',
                      height: 22,
                      bgcolor: evalItem.status === 'APT' ? 'tone.done.soft' : 'action.hover',
                      color: evalItem.status === 'APT' ? 'tone.done.main' : 'text.secondary',
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {evalItem.observations || '-'}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
};

export default BullEvaluationsHistoryTable;
