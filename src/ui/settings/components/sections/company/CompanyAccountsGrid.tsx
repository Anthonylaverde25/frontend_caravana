import { Box, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { Company } from '@/contexts/CompanyContext';
import { formatCuit } from '@/core/shared/domain/cuit';

interface CompanyAccountsGridProps {
  companies: Company[];
  activeCompanyId: number | null;
}

/** The companies of the account, one per row; the active one is marked. Read only. */
export default function CompanyAccountsGrid({ companies, activeCompanyId }: CompanyAccountsGridProps) {
  const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();

  return (
    <SheetGrid minWidth={720}>
      <TableHead>
        <TableRow>
          <TableCell sx={indexSx}>#</TableCell>
          <TableCell sx={headSx}>Empresa</TableCell>
          <TableCell sx={{ ...headSx, width: 150 }}>CUIT</TableCell>
          <TableCell sx={{ ...headSx, width: 150 }}>RENSPA</TableCell>
          <TableCell sx={{ ...headSx, width: 190 }}>Ubicación</TableCell>
          <TableCell sx={{ ...headSx, width: 110 }}>Estado</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {companies.map((company, index) => {
          const active = company.id === activeCompanyId;

          return (
            <TableRow key={company.id} sx={{ bgcolor: index % 2 === 1 ? zebraBg : 'inherit' }}>
              <TableCell sx={indexSx}>{index + 1}</TableCell>
              <TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{company.name}</TableCell>
              <TableCell sx={textCellSx}>{company.cuit ? formatCuit(company.cuit) : '—'}</TableCell>
              <TableCell sx={textCellSx}>{company.renspa || '—'}</TableCell>
              <TableCell sx={textCellSx}>{company.location || '—'}</TableCell>
              <TableCell sx={textCellSx}>
                {active ? (
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 600, color: 'success.dark' }}>
                    <FuseSvgIcon size={16}>heroicons-outline:check</FuseSvgIcon>
                    Activa
                  </Box>
                ) : (
                  <Box component="span" sx={{ color: 'text.secondary' }}>
                    —
                  </Box>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </SheetGrid>
  );
}
