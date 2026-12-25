import React, { useState } from 'react';
import {
  Alert,
  AlertTitle,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Toolbar,
  Typography,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Replay as ReplayIcon } from '@mui/icons-material';
import { ScanIssuesChip, type ScanIssue } from '../issues';
import { ScanLser01MetadataHeader } from './ScanLser01MetadataHeader';
import { ScanLser01Table } from './ScanLser01Table';
import { Lser01Metadata, WorkTemplateScanRow } from '../types';
import type { Lser01RepairState } from '../../../hooks/useLser01Submission';
import type { Lser01OrderSheet } from '../../../templates/lser01/useLser01Order';
import { useNavigate } from 'react-router';

interface Lser01RepairDialogProps {
  open: boolean;
  repair: Lser01RepairState | null;
  metadata: Lser01Metadata;
  onMetadataChange: <K extends keyof Lser01Metadata>(field: K, value: Lser01Metadata[K]) => void;
  sheet: Lser01OrderSheet;
  rows: WorkTemplateScanRow[];
  onRowChange: (index: number, field: keyof WorkTemplateScanRow, value: unknown) => void;
  onDeleteRow: (index: number) => void;
  rowKey: (row: WorkTemplateScanRow, index: number) => string;
  isSaving: boolean;
  /** Every problem of the load, for the guide opened from the bar. */
  issues: ScanIssue[];
  onRetry: () => void;
  onBack: () => void;
}

/**
 * Intermediate screen of the all-or-nothing LSER-01 load: nothing was saved, and the operator
 * repairs the header and the offending rows here before retrying.
 */
export const Lser01RepairDialog: React.FC<Lser01RepairDialogProps> = ({
  open,
  repair,
  metadata,
  onMetadataChange,
  sheet,
  rows,
  onRowChange,
  onDeleteRow,
  rowKey,
  isSaving,
  issues,
  onRetry,
  onBack,
}) => {
  const [showAllRows, setShowAllRows] = useState(false);
  const navigate = useNavigate();

  if (!repair) {
    return null;
  }

  const rowProblems = Object.keys(repair.rowErrorsById).length;
  const pendingRows = Object.keys(repair.rowErrorsById).filter((key) => !repair.editedRowIds.has(key)).length;
  // Fields with their own input show the error on it; the rest (place, sheet) go above.
  const generalErrors = repair.headerErrors.filter((e) => !['service_order_id', 'toros', 'start_date', 'paddock_id'].includes(e.field));
  const placeBlocked = generalErrors.some((e) => e.code === 'PLACE_NEEDS_DECISION');

  return (
    <Dialog open={open} fullScreen onClose={onBack}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'tone.danger.main' }}>
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Button color="inherit" startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Volver a la revisión
          </Button>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              Reparar planilla LSER-01
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>
              La carga está bloqueada: la orden sigue planificada y no salió ningún toro.
            </Typography>
          </Box>
          <ScanIssuesChip templateCode="LSER-01" issues={issues} onDark />
          <Button
            variant="contained"
            color="inherit"
            disabled={isSaving}
            startIcon={isSaving ? <CircularProgress size={16} /> : <ReplayIcon />}
            onClick={onRetry}
            sx={{ textTransform: 'none', fontWeight: 600, color: 'tone.danger.main', bgcolor: 'background.paper', '&:hover': { bgcolor: 'tone.danger.soft' } }}
          >
            {isSaving ? 'Validando…' : 'Reintentar carga'}
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1100, width: '100%', mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Alert severity="error" sx={{ borderRadius: '8px' }}>
          <AlertTitle sx={{ fontWeight: 600 }}>{repair.message}</AlertTitle>
          {repair.headerErrors.length > 0 && `${repair.headerErrors.length} problema(s) en el encabezado. `}
          {rowProblems > 0 && `${rowProblems} fila(s) con problemas${pendingRows < rowProblems ? `, ${rowProblems - pendingRows} ya editada(s)` : ''}. `}
          Corregí o quitá lo marcado y reintentá: el sistema vuelve a validar toda la planilla.
        </Alert>

        {generalErrors.map((error, i) => (
          <Alert key={`${error.field}-${error.code}-${i}`} severity="warning" sx={{ borderRadius: '8px' }}>
            {error.message}
          </Alert>
        ))}

        {placeBlocked && metadata.service_order_id && (
          <Alert
            severity="info"
            sx={{ borderRadius: '8px' }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate(`/gestation/services/conventional?orderId=${metadata.service_order_id}`)}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Abrir la orden
              </Button>
            }
          >
            El potrero pide una decisión que la planilla no trae. Iniciá la orden desde su pantalla con «Iniciar»: ahí
            elegís qué hacer con cada grupo.
          </Alert>
        )}

        <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
          <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary' }}>
            Encabezado
          </Typography>
          <ScanLser01MetadataHeader metadata={metadata} onChange={onMetadataChange} sheet={sheet} headerErrors={repair.headerErrors} />
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
            <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary' }}>
              {showAllRows ? `Todos los vientres (${rows.length})` : `Filas con problemas (${rowProblems})`}
            </Typography>
            <FormControlLabel
              control={<Switch size="small" checked={showAllRows} onChange={(e) => setShowAllRows(e.target.checked)} />}
              label={<Typography variant="caption" sx={{ fontWeight: 600 }}>Mostrar todas las filas</Typography>}
            />
          </Stack>
          <ScanLser01Table
            rows={rows}
            batches={sheet.batches}
            onRowChange={onRowChange}
            onDeleteRow={onDeleteRow}
            rowErrorsById={repair.rowErrorsById}
            editedRowIds={repair.editedRowIds}
            onlyWithErrors={!showAllRows}
            rowKey={rowKey}
          />
        </Paper>
      </Box>
    </Dialog>
  );
};

export default Lser01RepairDialog;
