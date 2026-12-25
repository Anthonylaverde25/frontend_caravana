import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Paper,
  Button,
  Stack,
  Alert,
} from '@mui/material';
import {
  CheckCircleOutline as CheckCircleOutlineIcon,
  Agriculture as AgricultureIcon,
  Pets as PetsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router';
import Cact01SuccessSummary from '../cact01/Cact01SuccessSummary';
import Dest01SuccessSummary from '../dest01/Dest01SuccessSummary';
import Lser01SuccessSummary from '../lser01/Lser01SuccessSummary';
import Par01SuccessSummary from '../par01/Par01SuccessSummary';

interface ScanSuccessDialogProps {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  templateCode: string;
  result: any;
}

export const ScanSuccessDialog: React.FC<ScanSuccessDialogProps> = ({
  open,
  onClose,
  onReset,
  templateCode,
  result,
}) => {
  const navigate = useNavigate();

  const isTor01 = templateCode === 'TOR-01';
  const isLser01 = templateCode === 'LSER-01';
  const isDest01 = templateCode === 'DEST-01';
  const isCact01 = templateCode === 'CACT-01';
  const isPar01 = templateCode === 'PAR-01';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: '8px', p: 1 } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          fontWeight: 600,
        }}
      >
        <CheckCircleOutlineIcon sx={{ color: 'tone.done.main', fontSize: 28 }} />
        {isPar01
          ? '¡Recorrida de Parición Registrada!'
          : isCact01
          ? '¡Cambio de Actividad Registrado Exitosamente!'
          : isDest01
          ? '¡Destete Registrado Exitosamente!'
          : isLser01
          ? '¡Servicio Iniciado!'
          : isTor01
            ? '¡Planilla Andrológica Procesada Exitosamente!'
            : '¡Tropa Ingresada Exitosamente!'}
      </DialogTitle>

      <DialogContent dividers>
        {result && isPar01 ? (
          <Par01SuccessSummary result={result} />
        ) : result && isCact01 ? (
          <Cact01SuccessSummary result={result} />
        ) : result && isDest01 ? (
          <Dest01SuccessSummary result={result} />
        ) : result && isLser01 ? (
          <Lser01SuccessSummary result={result} />
        ) : result && isTor01 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="success" sx={{ borderRadius: '6px' }}>
              Se procesó correctamente la revisación andrológica de{' '}
              <strong>{result.total_bulls_processed || 0}</strong> toros y se registraron{' '}
              <strong>{result.total_samples_created || 0}</strong> muestras de laboratorio (Raspaje ETS y Serología).
            </Alert>

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack spacing={1.2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Fecha de Evaluación:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {result.evaluation_date}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Toros en Manga:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {result.total_bulls_processed}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Muestras Biológicas Creadas:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {result.total_samples_created} tubos
                  </Typography>
                </Box>

                {result.summary && (
                  <Box sx={{ pt: 1, borderTop: '1px dashed', borderColor: 'divider' }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', }}>
                      Resumen Zootécnico & Físico:
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                      <Box sx={{ px: 1, py: 0.5, bgcolor: 'tone.done.soft', borderRadius: '4px' }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'tone.done.main' }}>
                          ✓ Aptos: {result.summary.apt}
                        </Typography>
                      </Box>
                      <Box sx={{ px: 1, py: 0.5, bgcolor: 'tone.danger.soft', borderRadius: '4px' }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'tone.danger.main' }}>
                          ✕ Rechazo: {result.summary.unfit}
                        </Typography>
                      </Box>
                      <Box sx={{ px: 1, py: 0.5, bgcolor: 'tone.attention.soft', borderRadius: '4px' }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'tone.attention.main' }}>
                          ⚠️ Tratamiento: {result.summary.under_treatment}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              </Stack>
            </Paper>
          </Box>
        ) : result ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="success" sx={{ borderRadius: 0 }}>
              Se registraron correctamente <strong>{result.total_processed}</strong> animales en el lote{' '}
              <strong>{result.batch?.name}</strong>.
            </Alert>

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: 0,
                border: 1,
                borderColor: 'divider',
              }}
            >
              <Stack spacing={1.2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Lote Asignado:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {result.batch?.name}
                  </Typography>
                </Box>
                {(result.batch?.activity_name || result.batch?.activity_code) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      Actividad Asignada:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'tone.done.main' }}>
                      {result.batch?.activity_name || result.batch?.activity_code}
                    </Typography>
                  </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Establecimiento / Finca:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {result.batch?.farm_name}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Peso Promedio del Lote:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {result.batch?.current_weight} kg
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={() => {
            onClose();
            onReset();
          }}
          variant="outlined"
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          Escanear Otra Planilla
        </Button>

        {isPar01 ? (
          <Button
            onClick={() => navigate(result?.birth_order ? `/birth-orders?orderId=${result.birth_order.id}` : '/birth-orders')}
            variant="contained"
            color="primary"
            startIcon={<AgricultureIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            Ver orden de parición
          </Button>
        ) : isCact01 ? (
          <Button
            onClick={() => navigate('/activities')}
            variant="contained"
            color="primary"
            startIcon={<AgricultureIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            Ver Planilla de Actividades
          </Button>
        ) : isDest01 ? (
          <Button
            onClick={() =>
              navigate(result?.weaning_order ? `/weaning-orders?orderId=${result.weaning_order.id}` : '/gestation/births?tab=batches')
            }
            variant="contained"
            color="primary"
            startIcon={<AgricultureIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            Ver orden de destete
          </Button>
        ) : isLser01 && result ? (
          <Button
            onClick={() => navigate(`/gestation/services/conventional?orderId=${result.service_order_id}`)}
            variant="contained"
            color="primary"
            startIcon={<PetsIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            Ver servicio
          </Button>
        ) : isTor01 ? (
          <Button
            onClick={() => navigate('/gestation/pre-service')}
            variant="contained"
            color="primary"
            startIcon={<PetsIcon />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '6px',
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            Ir a Pre-Servicio
          </Button>
        ) : (
          <Button
            onClick={() => navigate('/batches')}
            variant="contained"
            color="primary"
            startIcon={<AgricultureIcon />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          >
            Ver Lotes
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ScanSuccessDialog;
