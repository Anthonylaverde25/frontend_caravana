import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';
import type { LineExcess } from './purchaseLineCheck';
import { type SexCheck, malesAndFemales } from './sexCheck';

/** What the caravans being registered take over the purchase: of a sex, of a category, of a breed. */
export interface PurchaseMismatch {
  sex: SexCheck | null;
  lines: LineExcess[];
}

/** The mismatch to ask about before registering, or null when the caravans fit the purchase. */
export const purchaseMismatchOf = (sex: SexCheck | null, lines: LineExcess[]): PurchaseMismatch | null =>
  sex?.exceeds || lines.length > 0 ? { sex: sex?.exceeds ? sex : null, lines } : null;

interface PurchaseMismatchDialogProps {
  mismatch: PurchaseMismatch | null;
  onReview: () => void;
  onRegister: () => void;
}

/**
 * Asked on "Registrar" when the caravans bring more of a sex, of a category or of a counted breed
 * than the purchase declared: a value picked by mistake is fixed here; if it is what really came,
 * it is registered anyway and the server raises the incident for the seller. Never a block — what
 * arrived is the fact. The safe answer (review) is the main button.
 */
export const PurchaseMismatchDialog: React.FC<PurchaseMismatchDialogProps> = ({ mismatch, onReview, onRegister }) => {
  const sex = mismatch?.sex ?? null;
  const overSex = sex ? [sex.males > sex.declaredMales ? 'Machos' : null, sex.females > sex.declaredFemales ? 'Hembras' : null].filter(Boolean) : [];
  const lines = mismatch?.lines ?? [];
  const names = [
    ...overSex.map((word) => `«${word} de más»`),
    ...(lines.some((l) => l.kind === 'category') ? ['«Categoría de más»'] : []),
    ...(lines.some((l) => l.kind === 'breed') ? ['«Raza de más»'] : [])
  ];
  const incidents = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}` : (names[0] ?? '');

  return (
    <Dialog open={mismatch != null} onClose={onReview} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}>
      <Box sx={{ p: 2, px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 600 }}>
          Lo cargado no coincide con la compra
        </Typography>
      </Box>
      <DialogContent sx={{ p: 3 }}>
        {sex && (
          <Typography variant="body2" sx={{ mb: 1 }}>
            Sexos: se compraron <strong>{malesAndFemales(sex.declaredMales, sex.declaredFemales)}</strong>; con esta recepción quedarían{' '}
            <strong>{malesAndFemales(sex.males, sex.females)}</strong>.
          </Typography>
        )}
        {lines.map((line) => (
          <Typography key={line.what} variant="body2" sx={{ mb: 1 }}>
            {line.what}: se compraron <strong>{line.declared}</strong>; con esta recepción quedarían <strong>{line.received}</strong> (+{line.received - line.declared}).
          </Typography>
        ))}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          Si es un error de carga, revisá las columnas de la planilla. Si es lo que llegó, registralo igual: {names.length > 1 ? 'quedan las novedades' : 'queda la novedad'} {incidents} para revisar con el
          proveedor.
        </Typography>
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

export default PurchaseMismatchDialog;
