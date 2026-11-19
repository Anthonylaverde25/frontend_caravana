import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';
import { type SexCheck, malesAndFemales } from './sexCheck';

interface SexMismatchDialogProps {
  check: SexCheck | null;
  onReview: () => void;
  onRegister: () => void;
}

/**
 * Asked on "Registrar recepción" when the caravans bring more of a sex than the purchase declared:
 * a sex picked by mistake is fixed here; if it is what really came, it is registered anyway and
 * the server raises the incident for the seller. Never a block — what arrived is the fact. The
 * safe answer (review) is the main button.
 */
export const SexMismatchDialog: React.FC<SexMismatchDialogProps> = ({ check, onReview, onRegister }) => {
  const over = check ? [check.males > check.declaredMales ? 'Machos' : null, check.females > check.declaredFemales ? 'Hembras' : null].filter(Boolean) : [];

  return (
    <Dialog open={check != null} onClose={onReview} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}>
      <Box sx={{ p: 2, px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 600 }}>
          Los sexos no coinciden con la compra
        </Typography>
      </Box>
      <DialogContent sx={{ p: 3 }}>
        {check && (
          <>
            <Typography variant="body2">
              Esta compra declaró <strong>{malesAndFemales(check.declaredMales, check.declaredFemales)}</strong>. Con esta recepción
              quedarían <strong>{malesAndFemales(check.males, check.females)}</strong>.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Si es un error de carga, revisá la columna Sexo. Si es lo que llegó, registralo igual: queda una novedad «
              {over.join(' y ')} de más» para revisar con el proveedor.
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', gap: 1.5 }}>
        <Button onClick={onRegister} sx={{ fontWeight: 600, textTransform: 'none' }}>
          Registrar igual
        </Button>
        <Button variant="contained" disableElevation onClick={onReview} autoFocus sx={{ px: 3, fontWeight: 700, borderRadius: '6px', textTransform: 'none' }}>
          Revisar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SexMismatchDialog;
