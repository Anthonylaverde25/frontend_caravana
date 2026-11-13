import { Box, IconButton, Radio, Stack, Switch, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { ActivityDraft } from '@/ui/activities/components/useCompanyActivitiesDraft';

interface ActivitiesGridProps {
  items: ActivityDraft[];
  changedIds: Set<number>;
  onToggle: (id: number) => void;
  onSetInitial: (id: number) => void;
  onSetFinal: (id: number) => void;
  onMove: (index: number, direction: 'up' | 'down') => void;
  /** Without settings.livestock.write: the flow is shown, every control disabled. */
  readOnly?: boolean;
}

/** The activities of the company as a sheet: order, use, start and end; unsaved rows tinted amber. */
export default function ActivitiesGrid({ items, changedIds, onToggle, onSetInitial, onSetFinal, onMove, readOnly = false }: ActivitiesGridProps) {
  const { theme, headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
  const changedBg = alpha(theme.palette.warning.main, 0.08);

  return (
    <SheetGrid minWidth={760}>
      <TableHead>
        <TableRow>
          <TableCell sx={indexSx}>#</TableCell>
          <TableCell sx={{ ...headSx, width: 80 }}>Orden</TableCell>
          <TableCell sx={{ ...headSx, width: 140 }}>Código</TableCell>
          <TableCell sx={headSx}>Actividad</TableCell>
          <TableCell sx={{ ...headSx, width: 96 }}>En uso</TableCell>
          <TableCell sx={{ ...headSx, width: 90 }}>Inicial</TableCell>
          <TableCell sx={{ ...headSx, width: 130 }}>Último destino</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item, index) => {
          const changed = changedIds.has(item.id);

          return (
            <TableRow key={item.id} sx={{ bgcolor: changed ? changedBg : index % 2 === 1 ? zebraBg : 'inherit' }}>
              <TableCell sx={indexSx}>{index + 1}</TableCell>
              <TableCell sx={{ ...textCellSx, px: 0.25 }}>
                <Stack direction="row">
                  <IconButton size="small" disabled={readOnly || index === 0} onClick={() => onMove(index, 'up')} aria-label={`Subir ${item.name}`}>
                    <FuseSvgIcon size={16}>heroicons-outline:chevron-up</FuseSvgIcon>
                  </IconButton>
                  <IconButton size="small" disabled={readOnly || index === items.length - 1} onClick={() => onMove(index, 'down')} aria-label={`Bajar ${item.name}`}>
                    <FuseSvgIcon size={16}>heroicons-outline:chevron-down</FuseSvgIcon>
                  </IconButton>
                </Stack>
              </TableCell>
              <SheetGridTagCell tag={item.code} />
              <TableCell sx={{ ...textCellSx, fontWeight: 600, color: item.isEnabled ? 'text.primary' : 'text.secondary' }}>
                {item.name}
                {changed ? (
                  <Box component="span" sx={{ ml: 1, fontSize: '0.75rem', fontWeight: 600, color: 'warning.dark' }}>
                    Modificada
                  </Box>
                ) : (
                  !item.isEnabled && (
                    <Box component="span" sx={{ ml: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                      No se usa
                    </Box>
                  )
                )}
              </TableCell>
              <TableCell sx={{ ...textCellSx, px: 0.5 }}>
                <Switch size="small" checked={item.isEnabled} disabled={readOnly} onChange={() => onToggle(item.id)} inputProps={{ 'aria-label': `Usar ${item.name}` }} />
              </TableCell>
              <TableCell sx={{ ...textCellSx, px: 0.5 }}>
                <Radio size="small" checked={item.isInitial} disabled={readOnly || !item.isEnabled} onChange={() => onSetInitial(item.id)} inputProps={{ 'aria-label': `${item.name} es la inicial` }} />
              </TableCell>
              <TableCell sx={{ ...textCellSx, px: 0.5 }}>
                <Radio size="small" checked={item.isFinal} disabled={readOnly || !item.isEnabled} onChange={() => onSetFinal(item.id)} inputProps={{ 'aria-label': `${item.name} es el último destino` }} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </SheetGrid>
  );
}
