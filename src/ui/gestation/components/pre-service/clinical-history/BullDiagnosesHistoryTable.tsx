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
import { HistoricalDiagnosis } from '@/core/pre-service/domain/BullClinicalHistory';

interface BullDiagnosesHistoryTableProps {
  diagnoses: HistoricalDiagnosis[];
}

export const BullDiagnosesHistoryTable: React.FC<BullDiagnosesHistoryTableProps> = ({ diagnoses }) => {

  if (!diagnoses || diagnoses.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: '8px', border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          No hay afecciones clínicas o diagnósticos veterinarios registrados para este reproductor.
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
          Historial de Diagnósticos Clínicos &amp; Tratamientos Farmacológicos
        </Typography>
      </Box>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={headerCellStyle}>Fecha Diagnóstico</TableCell>
            <TableCell sx={headerCellStyle}>Patología / Afección</TableCell>
            <TableCell sx={headerCellStyle}>Impacto Zootécnico</TableCell>
            <TableCell sx={headerCellStyle}>Veterinario Actuante</TableCell>
            <TableCell sx={headerCellStyle}>Estado Clínico</TableCell>
            <TableCell sx={headerCellStyle}>Fecha Alta Médica</TableCell>
            <TableCell sx={headerCellStyle}>Notas de Tratamiento</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {diagnoses.map((diag) => {
            const isActive = diag.status === 'ACTIVE';

            return (
              <TableRow key={diag.id} hover>
                <TableCell sx={{ fontWeight: 600, fontSize: 'data' }}>
                  {diag.diagnosis_date}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: 'data' }}>
                  {diag.pathogen_name}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={diag.pathogen_is_disqualifying ? 'Descarte obligatorio' : 'Tratable en campo'}
                    sx={{
                      fontWeight: 600,
                      fontSize: 'min',
                      height: 20,
                      bgcolor: diag.pathogen_is_disqualifying ? 'tone.danger.soft' : 'tone.attention.soft',
                      color: diag.pathogen_is_disqualifying ? 'tone.danger.main' : 'tone.attention.main',
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data' }}>
                  {diag.veterinarian_name || 'Dr. Veterinario'}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={isActive ? 'En tratamiento' : 'Alta médica (resuelto)'}
                    sx={{
                      fontWeight: 600,
                      fontSize: 'min',
                      height: 22,
                      bgcolor: isActive ? 'tone.danger.soft' : 'tone.done.soft',
                      color: isActive ? 'tone.danger.main' : 'tone.done.main',
                    }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {diag.resolution_date || '-'}
                </TableCell>
                <TableCell sx={{ fontSize: 'data', color: 'text.secondary' }}>
                  {diag.treatment_notes || '-'}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
};

export default BullDiagnosesHistoryTable;
