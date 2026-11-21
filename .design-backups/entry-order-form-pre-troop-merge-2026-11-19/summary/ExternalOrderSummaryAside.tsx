import React from 'react';
import { Box, ButtonBase, Divider, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ExternalBatchForm, ExternalSectionId, sectionAnchor } from '../externalFormParts';
import { useOrderFormSummary } from './useOrderFormSummary';

interface ExternalOrderSummaryAsideProps {
  form: ExternalBatchForm;
  atReception: boolean;
}

const kg = (value: number) => `${value.toLocaleString('es-AR', { maximumFractionDigits: 1 })} kg`;

const reveal = (section: ExternalSectionId) => {
  const target = document.getElementById(sectionAnchor(section));

  target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  target?.querySelector<HTMLElement>('input:not([type="hidden"]), [role="combobox"]')?.focus({ preventScroll: true });
};

/** A label and its value; an empty value shows a dash, never a guess. */
const Fact: React.FC<{ label: string; children?: React.ReactNode }> = ({ label, children }) => (
  <Box>
    <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary', mb: 0.25 }}>{label}</Typography>
    {children ? (
      <Typography component="div" sx={{ fontSize: '0.84rem', fontWeight: 600, color: 'text.primary', lineHeight: 1.4 }}>
        {children}
      </Typography>
    ) : (
      <Typography sx={{ fontSize: '0.84rem', color: 'text.disabled' }}>—</Typography>
    )}
  </Box>
);

/**
 * The purchase at a glance, beside the form and kept in view while scrolling: the troop's head and
 * estimated kilos, what is declared, and what confirming still needs — each item takes the user to
 * its field. A neutral checklist, not validation: the primary action still checks on click.
 */
export const ExternalOrderSummaryAside: React.FC<ExternalOrderSummaryAsideProps> = ({ form, atReception }) => {
  const summary = useOrderFormSummary(form, atReception);
  const ready = summary.missing.length === 0;

  return (
    <Box
      component="aside"
      aria-label="Resumen de la compra"
      sx={{
        position: { lg: 'sticky' },
        top: { lg: 24 },
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px',
        bgcolor: (t) => alpha(t.palette.text.primary, 0.015),
        overflow: 'hidden'
      }}
    >
      <Box sx={{ px: 2.5, pt: 2.25, pb: 2 }}>
        <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.04em' }}>
          RESUMEN DE LA COMPRA
        </Typography>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 1 }}>
          <Typography sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1, color: 'text.primary' }}>{summary.headCount}</Typography>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'text.secondary' }}>
            {summary.headCount === 1 ? 'cabeza' : 'cabezas'}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary', fontSize: '0.8rem' }}>
          {[summary.sexes, summary.totalWeight != null ? `≈ ${kg(summary.totalWeight)} en pie` : null].filter(Boolean).join(' · ') ||
            'Cargá la tropa para ver el total'}
        </Typography>
      </Box>

      <Divider />

      <Stack spacing={1.75} sx={{ px: 2.5, py: 2 }}>
        <Fact label="Proveedor">{summary.providerName}</Fact>
        <Fact label="Establecimiento">{summary.farmLabel}</Fact>
        <Fact label="Fecha de compra">{summary.purchaseDate}</Fact>
        <Fact label="Tropa">{summary.troopLines.length > 0 && summary.troopLines.map((line) => <div key={line}>{line}</div>)}</Fact>
        <Fact label="Razas">{summary.breeds.length > 0 && summary.breeds.join(', ')}</Fact>
        {!atReception && (
          <Fact label="Peso">
            {summary.weightPerHead != null &&
              `${kg(summary.weightPerHead)} por cabeza${summary.shrinkPercent != null ? ` · desbaste ${summary.shrinkPercent} %` : ''}`}
          </Fact>
        )}
        <Fact label="Destino">{summary.destination}</Fact>
      </Stack>

      <Divider />

      <Box sx={{ px: 2.5, py: 2 }}>
        {ready ? (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'success.main' }}>
            <FuseSvgIcon size={18}>heroicons-outline:check-circle</FuseSvgIcon>
            <Typography sx={{ fontSize: '0.82rem', fontWeight: 700 }}>
              {atReception ? 'Lista para seguir con el DTE' : 'Lista para confirmar'}
            </Typography>
          </Stack>
        ) : (
          <>
            <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
              Falta para {atReception ? 'continuar' : 'confirmar'}
            </Typography>
            <Stack spacing={0.25}>
              {summary.missing.map((item) => (
                <ButtonBase
                  key={item.label}
                  onClick={() => reveal(item.section)}
                  sx={{
                    justifyContent: 'flex-start',
                    gap: 1,
                    py: 0.5,
                    px: 0.75,
                    mx: -0.75,
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    color: 'text.secondary',
                    '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'warning.main', flexShrink: 0 }} />
                  {item.label}
                  <FuseSvgIcon size={14} sx={{ ml: 'auto', opacity: 0.6 }}>
                    heroicons-outline:arrow-right
                  </FuseSvgIcon>
                </ButtonBase>
              ))}
            </Stack>
          </>
        )}
        <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'text.secondary', lineHeight: 1.4 }}>
          {atReception
            ? 'Después se cargan el DTE y las caravanas de cada animal.'
            : 'Al confirmar, la orden queda en espera del DTE. Sin terminar, guardala como borrador.'}
        </Typography>
      </Box>
    </Box>
  );
};

export default ExternalOrderSummaryAside;
