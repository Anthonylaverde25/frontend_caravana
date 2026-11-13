import { Box, Switch, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { SHRUNK_CONDITION_LABELS, WeighingType } from '@/core/weighing/domain/entities/Weighing';

interface WeighingTypesGridProps {
  types: WeighingType[];
  isPending: boolean;
  onToggle: (type: WeighingType, isActive: boolean) => void;
  /** Without settings.livestock.write: the state is shown, the switch disabled. */
  readOnly?: boolean;
}

const COLUMNS = 7;

const modality = (type: WeighingType): string =>
  type.allows_individual && type.allows_group ? 'Individual y tropa' : type.allows_individual ? 'Individual' : 'Tropa';

/** The weighing purposes as a sheet: what each one is for, whether it feeds the gain curve and whether it is offered. */
export default function WeighingTypesGrid({ types, isPending, onToggle, readOnly = false }: WeighingTypesGridProps) {
  const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();

  return (
    <SheetGrid minWidth={1000}>
      <TableHead>
        <TableRow>
          <TableCell sx={indexSx}>#</TableCell>
          <TableCell sx={{ ...headSx, width: 170 }}>Código</TableCell>
          <TableCell sx={headSx}>Tipo de pesaje</TableCell>
          <TableCell sx={{ ...headSx, width: 140 }}>Modalidad</TableCell>
          <TableCell sx={{ ...headSx, width: 150 }}>Condición</TableCell>
          <TableCell sx={{ ...headSx, width: 140 }}>Curva de ganancia</TableCell>
          <TableCell sx={{ ...headSx, width: 160 }}>Estado</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {types.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Ningún tipo de pesaje coincide con el filtro.</SheetGridEmptyRow>}
        {types.map((type, index) => (
          <TableRow key={type.id} sx={{ bgcolor: index % 2 === 1 ? zebraBg : 'inherit' }}>
            <TableCell sx={indexSx}>{index + 1}</TableCell>
            <SheetGridTagCell tag={type.code} />
            <TableCell sx={{ ...textCellSx, height: 'auto', py: 0.75, color: type.is_active ? 'text.primary' : 'text.secondary' }}>
              <Typography component="span" sx={{ display: 'block', fontWeight: 600, fontSize: '0.85rem' }}>
                {type.name}
              </Typography>
              {type.description && (
                <Typography component="span" sx={{ display: 'block', fontSize: '0.72rem', color: 'text.secondary' }}>
                  {type.description}
                </Typography>
              )}
            </TableCell>
            <TableCell sx={textCellSx}>{modality(type)}</TableCell>
            <TableCell sx={textCellSx}>{SHRUNK_CONDITION_LABELS[type.default_shrunk_condition]}</TableCell>
            <TableCell sx={textCellSx}>
              <Box
                component="span"
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 600, color: type.affects_adpv ? 'success.dark' : 'text.secondary' }}
              >
                <FuseSvgIcon size={16}>{type.affects_adpv ? 'heroicons-outline:check' : 'heroicons-outline:minus'}</FuseSvgIcon>
                {type.affects_adpv ? 'Entra' : 'No entra'}
              </Box>
            </TableCell>
            <TableCell sx={{ ...textCellSx, px: 0.5 }}>
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <Switch
                  size="small"
                  checked={type.is_active}
                  disabled={readOnly || isPending}
                  onChange={(e) => onToggle(type, e.target.checked)}
                  inputProps={{ 'aria-label': `Habilitar ${type.name}` }}
                />
                <Box component="span" sx={{ fontSize: '0.8rem', color: type.is_active ? 'text.primary' : 'text.secondary' }}>
                  {type.is_active ? 'Habilitado' : 'Deshabilitado'}
                </Box>
              </Box>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </SheetGrid>
  );
}
