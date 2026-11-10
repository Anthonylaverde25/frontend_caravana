import { Box, Typography } from '@mui/material';
import { Company } from '@/contexts/CompanyContext';
import { formatCuit } from '@/core/shared/domain/cuit';

interface Fact {
  label: string;
  value: string;
  /** A value the company still has to load: shown in amber. */
  missing?: boolean;
}

/**
 * The header attributes of /settings: the active company's identification in one row, each fact a
 * label over its value with a vertical divider between them. Wraps on narrow screens.
 */
export default function SettingsHeaderFacts({ company }: { company?: Company }) {
  const facts: Fact[] = [
    { label: 'Empresa activa', value: company?.name ?? '—' },
    company?.cuit ? { label: 'CUIT', value: formatCuit(company.cuit) } : { label: 'CUIT', value: 'Sin cargar', missing: true },
    { label: 'RENSPA', value: company?.renspa || '—' },
    { label: 'Ubicación', value: company?.location || '—' },
  ];

  return (
    <Box component="dl" sx={{ display: 'flex', flexWrap: 'wrap', rowGap: 1.5, m: 0, pb: { xs: 2, sm: 2.5 } }}>
      {facts.map((fact, index) => (
        <Box
          key={fact.label}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.25,
            pr: 3,
            pl: index === 0 ? 0 : 3,
            borderLeft: index === 0 ? 0 : 1,
            borderColor: 'divider',
          }}
        >
          <Typography component="dt" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
            {fact.label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontSize: '0.875rem', fontWeight: 600, color: fact.missing ? 'warning.dark' : 'text.primary' }}>
            {fact.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
