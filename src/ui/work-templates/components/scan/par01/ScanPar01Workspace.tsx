import React, { useEffect, useMemo, useRef } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { NoteAdd as NoteAddIcon } from '@mui/icons-material';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import ScanPar01OrderBand from './ScanPar01OrderBand';
import ScanPar01Table from './ScanPar01Table';
import { toBreedOptions } from './par01Catalog';
import { reconcilePar01Closing } from './par01BreedLegend';
import { par01RowStatus } from './par01RowStatus';
import type { Par01PagesState } from '../../../hooks/usePar01Pages';
import type { Par01BirthOrderState } from '../../../hooks/usePar01BirthOrder';
import type { Par01Problems } from '@/core/work-templates/domain/rules/par01Sheet';
import Par01WeighLaterBar from './Par01WeighLaterBar';

const ACCEPTED_FILE_TYPES = '.png,.jpg,.jpeg,.webp,.pdf';

interface ScanPar01WorkspaceProps {
  state: Par01PagesState;
  order: Par01BirthOrderState;
  problems: Par01Problems;
  onPreviewPage: (previewUrl: string) => void;
  onObtainOrder: () => void;
  isObtainingOrder: boolean;
  isSaving: boolean;
}

/**
 * The review of a PAR-01 load: pages, birth order, AI-decoded breed legend (Option B), non-blocking
 * Closing Control reconciliation, editable observations, and per-row supervision before saving.
 */
export const ScanPar01Workspace: React.FC<ScanPar01WorkspaceProps> = ({
  state,
  order,
  problems,
  onPreviewPage,
  onObtainOrder,
  isObtainingOrder,
  isSaving
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: breedList = [] } = useBreeds();
  const breeds = useMemo(() => toBreedOptions(breedList), [breedList]);
  const round = state.metadata.fecha_recorrida;
  const withoutOrder = !state.metadata.orden_paricion.trim();

  // Auto-decode A-D breed codes or apply fixed breed once per loaded sheet when catalog is ready.
  const appliedLegendRef = useRef<string | null>(null);
  const pageSignature = `${state.pages.map((p) => p.key).join('|')}::${state.metadata.raza_modo}::${state.metadata.raza_leyenda}`;

  useEffect(() => {
    if (breeds.length === 0 || state.pages.length === 0) return;
    if (!state.metadata.raza_modo && !state.metadata.raza_leyenda) return;
    if (appliedLegendRef.current === pageSignature) return;

    appliedLegendRef.current = pageSignature;
    state.applyBreedLegend(breeds);
  }, [breeds, state, pageSignature]);

  const closingDiscrepancies = useMemo(() => reconcilePar01Closing(state.pages, state.rows), [state.pages, state.rows]);

  // R1: what this load brings that the order does not know yet, and what it only repeats.
  const tally = useMemo(() => {
    const result = { news: 0, already: 0, overdue: 0, differs: 0, missingDates: 0 };

    state.rows.forEach((row) => {
      const status = par01RowStatus(row, order.animalOf(row.caravana_madre));

      if (status.kind === 'already') result.already += 1;
      else if (status.kind === 'differs') result.differs += 1;
      else if (status.kind === 'overdue_kept') result.overdue += 1;
      else if (!status.mark.empty) {
        result.news += 1;
        if (status.mark.overdue && !status.mark.outcome) result.overdue += 1;
        if (!row.fecha_nacimiento) result.missingDates += 1;
      }
    });

    return result;
  }, [state.rows, order]);
  const missingDates = tally.missingDates;

  const handleFiles = async (files: FileList | null) => {
    for (const file of Array.from(files ?? [])) {
      if (!(await state.addPageFromFile(file))) break;
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <Box>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
          <Box sx={{ pl: 1.5, borderLeft: '3px solid', borderLeftColor: 'primary.main', mr: 1 }}>
            <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 1 }}>
              Hojas de la recorrida ({state.pages.length})
            </Typography>
          </Box>
          {state.pages.map((page, idx) => (
            <Chip
              key={page.key}
              size="small"
              color="success"
              variant="outlined"
              label={`Hoja ${page.hojaNumero ?? idx + 1} ✓ · ${page.rows.length} filas`}
              onClick={page.previewUrl ? () => onPreviewPage(page.previewUrl as string) : undefined}
              onDelete={isSaving || state.pages.length === 1 ? undefined : () => state.removePage(page.key)}
              sx={{ fontWeight: 600, borderRadius: '4px' }}
            />
          ))}
          {state.missingPages.map((n) => (
            <Chip key={`missing-${n}`} size="small" color="warning" label={`Hoja ${n} falta`} sx={{ fontWeight: 600, borderRadius: '4px' }} />
          ))}
          <Box sx={{ flexGrow: 1 }} />
          <input ref={inputRef} type="file" multiple accept={ACCEPTED_FILE_TYPES} style={{ display: 'none' }} onChange={(e) => handleFiles(e.target.files)} />
          <Button
            size="small"
            variant="outlined"
            startIcon={state.isIdentifying ? <CircularProgress size={14} /> : <NoteAddIcon />}
            disabled={isSaving || state.isIdentifying}
            onClick={() => inputRef.current?.click()}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {state.isIdentifying ? 'Analizando hoja…' : 'Agregar hoja'}
          </Button>
        </Stack>
        {state.pageError && (
          <Alert severity="error" onClose={() => state.setPageError(null)} sx={{ borderRadius: '6px' }}>
            {state.pageError}
          </Alert>
        )}
      </Box>

      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <ScanPar01OrderBand order={order} onObtainOrder={onObtainOrder} isObtaining={isObtainingOrder} isSaving={isSaving} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} flexWrap="wrap">
          <TextField
            size="small"
            label="Orden de parición"
            value={state.metadata.orden_paricion}
            onChange={(e) => state.setMetadataField('orden_paricion', e.target.value)}
            error={order.notFound}
            helperText={
              order.notFound ? 'No existe: corregí la lectura, o borralo si la planilla se llenó sin orden.' : withoutOrder ? 'En blanco' : ' '
            }
            sx={{
              minWidth: 230,
              ...(withoutOrder && {
                '& .MuiInputLabel-root, & .MuiFormHelperText-root': { color: 'warning.main', fontWeight: 600 },
                '& .MuiOutlinedInput-notchedOutline, & .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'warning.main', borderWidth: 2 }
              })
            }}
          />
          <TextField
            size="small"
            type="date"
            label="Fecha de recorrida"
            value={round}
            onChange={(e) => state.setMetadataField('fecha_recorrida', e.target.value)}
            InputLabelProps={{ shrink: true }}
            helperText=" "
          />
          <Button
            size="small"
            variant="outlined"
            disabled={!round || missingDates === 0}
            onClick={() => state.fillMissingDates(round)}
            sx={{ textTransform: 'none', fontWeight: 600, mb: 2.5, whiteSpace: 'nowrap' }}
          >
            Usarla en {missingDates} fila(s) sin fecha
          </Button>
          <TextField
            size="small"
            label="Observaciones de la recorrida"
            value={state.metadata.observaciones}
            onChange={(e) => state.setMetadataField('observaciones', e.target.value)}
            helperText=" "
            sx={{ flex: 1, minWidth: 220 }}
          />
        </Stack>

        {(state.metadata.raza_modo || state.metadata.raza_leyenda) && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
            <Chip
              size="small"
              color="info"
              variant="outlined"
              label={state.metadata.raza_modo === 'FIJA' ? 'Raza fija impresa' : 'Códigos de raza (A–D)'}
              sx={{ fontWeight: 600 }}
            />
            <TextField
              size="small"
              label="Leyenda leída del encabezado"
              value={state.metadata.raza_leyenda}
              onChange={(e) => state.setMetadataField('raza_leyenda', e.target.value)}
              sx={{ flex: 1, minWidth: 240 }}
            />
            <Button
              size="small"
              variant="outlined"
              disabled={breeds.length === 0 || !state.metadata.raza_leyenda.trim()}
              onClick={() => state.applyBreedLegend(breeds)}
              sx={{ textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              Reaplicar a filas
            </Button>
          </Stack>
        )}

        {closingDiscrepancies.length > 0 && (
          <Alert severity="warning" sx={{ borderRadius: '6px' }}>
            <strong>Control de Cierre vs. filas extraídas (verificación preventiva):</strong>{' '}
            {closingDiscrepancies.join(' · ')}
          </Alert>
        )}

        {problems.header.map((problem) => (
          <Alert key={`${problem.code}-${problem.message}`} severity="error" sx={{ borderRadius: '6px' }}>
            {problem.message}
          </Alert>
        ))}
        {Object.keys(problems.byRowId).length > 0 && (
          <Alert severity="error" sx={{ borderRadius: '6px' }}>
            {Object.keys(problems.byRowId).length} fila(s) con problemas, marcadas en la tabla. No se guardó nada: corregilas y confirmá de nuevo.
          </Alert>
        )}
      </Box>

      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" color="primary" variant="outlined" label={`${tally.news} nueva(s)`} sx={{ fontWeight: 600 }} />
          <Chip size="small" variant="outlined" label={`${tally.already} ya registrada(s)`} sx={{ fontWeight: 600 }} />
          <Chip size="small" color="warning" variant="outlined" label={`${tally.overdue} atrasada(s) (N)`} sx={{ fontWeight: 600 }} />
          {tally.differs > 0 && (
            <Chip size="small" color="warning" label={`${tally.differs} distinta(s) a lo registrado: se conserva lo registrado`} sx={{ fontWeight: 600 }} />
          )}
        </Stack>
        <Par01WeighLaterBar state={state} order={order} />
        <ScanPar01Table rows={state.rows} order={order} problems={problems} onRowChange={state.updateRow} onDeleteRow={state.deleteRow} />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" color="text.secondary">
            Sin marcar = el vientre sigue pendiente. NM = el ternero nació sin vida · M = nació vivo y murió al pie · N = atrasada (pasó su
            FPP sin parir). Lo ya registrado se saltea. La cría nace en el lote actual de su madre.
          </Typography>
          <Button size="small" onClick={state.addRow} disabled={isSaving} sx={{ textTransform: 'none', fontWeight: 600 }}>
            + Agregar fila
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default ScanPar01Workspace;
