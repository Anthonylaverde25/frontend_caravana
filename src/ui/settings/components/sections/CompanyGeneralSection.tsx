import { ReactNode, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useCompany } from '@/contexts/CompanyContext';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { formatCuit } from '@/core/shared/domain/cuit';
import CompanyCuitDialog from '../../CompanyCuitDialog';
import SettingsSection from '../SettingsSection';
import CompanyAccountsGrid from './company/CompanyAccountsGrid';

function Fact({ label, caption, action, children }: { label: string; caption?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr auto', sm: '200px minmax(0, 1fr) auto' },
        columnGap: 3,
        alignItems: 'center',
        py: 1.75,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography component="dt" sx={{ fontSize: '0.875rem', color: 'text.secondary', gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
        {label}
      </Typography>
      <Box component="dd" sx={{ m: 0, minWidth: 0 }}>
        <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>{children}</Box>
        {caption && (
          <Typography component="span" sx={{ display: 'block', mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}>
            {caption}
          </Typography>
        )}
      </Box>
      <Box sx={{ textAlign: 'right' }}>{action}</Box>
    </Box>
  );
}

const subTitleSx = { fontSize: '1rem', fontWeight: 700 } as const;

/** The active company's identification, one fact per row (only the CUIT is changed from here), then the account's companies. */
export default function CompanyGeneralSection() {
  const { activeCompanyId, companies } = useCompany();
  const company = companies.find((c) => c.id === activeCompanyId);
  const [editingCuit, setEditingCuit] = useState(false);
  const canWrite = useCan()(Permission.SETTINGS_COMPANY_WRITE);

  return (
    <SettingsSection id="company">
      <Box component="section" aria-labelledby="company-identification">
        <Typography component="h3" id="company-identification" sx={subTitleSx}>
          Identificación
        </Typography>
        <Box component="dl" sx={{ m: 0, mt: 0.5 }}>
          <Fact label="Nombre">{company?.name ?? '—'}</Fact>
          <Fact
            label="CUIT"
            caption="Receptor fiscal de las facturas; se consulta en ARCA al cambiarlo."
            action={
              company &&
              canWrite && (
                <Button variant="outlined" size="small" onClick={() => setEditingCuit(true)} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}>
                  {company.cuit ? 'Cambiar CUIT' : 'Cargar CUIT'}
                </Button>
              )
            }
          >
            {company?.cuit ? (
              formatCuit(company.cuit)
            ) : (
              <Box component="span" sx={{ color: 'warning.dark', fontWeight: 600 }}>
                Sin cargar
              </Box>
            )}
          </Fact>
          <Fact label="RENSPA" caption="Registro de SENASA; va en las planillas y en los documentos de traslado.">
            {company?.renspa || '—'}
          </Fact>
          <Fact label="Ubicación">{company?.location || '—'}</Fact>
        </Box>
      </Box>

      {companies.length > 1 && (
        <Stack component="section" aria-labelledby="company-accounts" spacing={1.5}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1}>
            <Typography component="h3" id="company-accounts" sx={subTitleSx}>
              Empresas de la cuenta ({companies.length})
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>La empresa activa se cambia desde la barra superior.</Typography>
          </Stack>
          <CompanyAccountsGrid companies={companies} activeCompanyId={activeCompanyId} />
        </Stack>
      )}

      {company && (
        <CompanyCuitDialog open={editingCuit} onClose={() => setEditingCuit(false)} companyName={company.name} cuit={company.cuit ?? null} />
      )}
    </SettingsSection>
  );
}
