import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';

interface ExcessHeadsDialogProps {
  /** Caravans over what the DTE declares, or null when closed. */
  excess: { declared: number; caravans: number } | null;
  onReview: () => void;
  onRegister: () => void;
}

/**
 * Asked on "Registrar recepción" when more caravans were loaded than the DTE declares: a caravan
 * typed twice or a row left from a test is fixed here; if more animals really came, they are
 * received and the server raises "Cabezas de más" for the seller. Never a block. The safe answer
 * (review) is the main button.
 */
export const ExcessHeadsDialog: React.FC<ExcessHeadsDialogProps> = ({ excess, onReview, onRegister }) => (
  <Dialog open={excess != null} onClose={onReview} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}>
    <Box sx={{ p: 2, px: 3, borderBottom: 1, borderColor: 'divider' }}>
      <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 600 }}>
        Hay más caravanas que cabezas en el DTE
      </Typography>
    </Box>
    <DialogContent sx={{ p: 3 }}>
      {excess && (
        <>
          <Typography variant="body2">
            El DTE declara <strong>{excess.declared}</strong> {excess.declared === 1 ? 'cabeza' : 'cabezas'} y cargaste{' '}
            <strong>{excess.caravans}</strong> {excess.caravans === 1 ? 'caravana' : 'caravanas'}.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Si es un error de carga, revisá la grilla. Si llegaron más animales, registralos igual: queda una novedad «Cabezas de
            más» para revisar con el proveedor.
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

export default ExcessHeadsDialog;
