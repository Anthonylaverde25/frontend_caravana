import { memo, useRef } from 'react';
import { Checkbox, MenuItem, TableCell, TableRow, TextField } from '@mui/material';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { useMountWhenNear } from '@/components/sheet-grid/useMountWhenNear';
import type { PendingPaternity, SireIdentificationMethod } from '@/features/paternity/hooks/usePendingPaternities';
import { formatDate } from '@/ui/herd/utils/herdFormat';
import PaternitySireCell, { type MaleOption } from './PaternitySireCell';
import { castrationNotice } from '@/features/paternity/sireEligibility';
import { METHOD_LABELS, type PaternityValue, calfTag, hasChosenSire } from './paternityModel';

interface PaternityRowProps {
  calf: PendingPaternity;
  value: PaternityValue;
  males: MaleOption[];
  selected: boolean;
  problem?: string;
  /** Stable callbacks keyed by calf, so an edit re-renders only its own row. */
  onToggleSelected: (calfId: number) => void;
  onChange: (calfId: number, patch: Partial<PaternityValue>) => void;
}

/**
 * What the row tells besides an error: a sire outside the service, out of the dates, or castrated
 * since the conception.
 */
function rowNotice(calf: PendingPaternity, males: MaleOption[], value: PaternityValue): { warning?: string; info?: string } {
  const { father_id: fatherId, semen_sire_id: semenSireId } = value;
  if (fatherId !== null || semenSireId !== null) {
    const warnings: string[] = [];
    const candidate = semenSireId !== null
      ? calf.candidates.find((c) => c.semen_sire_id === semenSireId)
      : calf.candidates.find((c) => c.id === fatherId);
    if (!candidate) warnings.push('No estuvo en el servicio de la madre: se confirma igual y queda advertido.');
    else if (candidate.compatible_by_date === false) warnings.push('Su estadía o inseminación no coincide con la concepción estimada.');
    if (fatherId !== null) {
      const castration = castrationNotice(
        males.find((male) => male.id === fatherId),
        calf.conception_window
      );
      if (castration) warnings.push(castration);
    }
    if (warnings.length > 0) return { warning: warnings.join(' ') };
  }
  if (calf.candidates.length === 0) return { info: 'Sin toros registrados en el servicio de la madre.' };
  return {};
}

/** The name of the chosen sire, for a row still drawn as text. */
function sireLabel(calf: PendingPaternity, males: MaleOption[], value: PaternityValue): string | null {
  if (value.semen_sire_id !== null) {
    return calf.candidates.find((c) => c.semen_sire_id === value.semen_sire_id)?.identification ?? `Semen #${value.semen_sire_id}`;
  }
  if (value.father_id === null) return null;
  return calf.candidates.find((c) => c.id === value.father_id)?.identification ?? males.find((m) => m.id === value.father_id)?.identification ?? `#${value.father_id}`;
}

/**
 * One pending calf: its sire, how it was identified and a note. Until the row comes near the
 * visible part of the grid its three inputs are drawn as text in the same cells: the inputs are the
 * costly part of the row, and a sheet of many calves would otherwise mount them all at once.
 */
function PaternityRow({ calf, value, males, selected, problem, onToggleSelected, onChange: onChangeOf }: PaternityRowProps) {
  const onChange = (patch: Partial<PaternityValue>) => onChangeOf(calf.calf_id, patch);
  const { cellSx, inputSx, indexSx, textCellSx, zebraBg, selectedBg, errorRing } = useGridCellStyles();
  const rowRef = useRef<HTMLTableRowElement>(null);
  const isLive = useMountWhenNear(rowRef);
  const notice = rowNotice(calf, males, value);
  const sexLabel = calf.calf_sex === 'M' ? 'Macho' : calf.calf_sex === 'H' ? 'Hembra' : '';
  const hasSire = hasChosenSire(value);

  return (
    <TableRow ref={rowRef} sx={{ '&:nth-of-type(even)': { bgcolor: zebraBg }, ...(selected && { bgcolor: `${selectedBg} !important` }) }}>
      <TableCell align="center" sx={{ ...indexSx, width: 44 }}>
        <Checkbox size="small" checked={selected} onChange={() => onToggleSelected(calf.calf_id)} />
      </TableCell>
      <SheetGridTagCell tag={calfTag(calf)} caption={`Madre ${calf.mother_identification ?? '—'}${sexLabel ? ` · ${sexLabel}` : ''}`} />
      <TableCell sx={textCellSx}>{formatDate(calf.birth_date)}</TableCell>
      <TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
        {formatDate(calf.conception_window.from)} – {formatDate(calf.conception_window.to)}
      </TableCell>
      {isLive ? (
        <>
          <PaternitySireCell
            calfId={calf.calf_id}
            window={calf.conception_window}
            candidates={calf.candidates}
            males={males}
            fatherId={value.father_id}
            semenSireId={value.semen_sire_id}
            error={Boolean(problem) && !hasSire}
            onChange={(patch) => onChange(patch)}
          />
          <TableCell sx={{ ...cellSx, ...(problem && value.method === null ? errorRing : {}) }}>
            <TextField
              select
              fullWidth
              value={value.method ?? ''}
              onChange={(e) => onChange({ method: (e.target.value || null) as SireIdentificationMethod | null })}
              SelectProps={{ displayEmpty: true }}
              sx={inputSx}
            >
              <MenuItem value="">
                <em>—</em>
              </MenuItem>
              {(Object.keys(METHOD_LABELS) as SireIdentificationMethod[]).map((method) => (
                <MenuItem key={method} value={method}>
                  {METHOD_LABELS[method]}
                </MenuItem>
              ))}
            </TextField>
          </TableCell>
          <TableCell sx={cellSx}>
            <TextField fullWidth placeholder="Evidencia (opcional)" value={value.notes} onChange={(e) => onChange({ notes: e.target.value })} sx={inputSx} />
          </TableCell>
        </>
      ) : (
        <>
          <TableCell sx={{ ...textCellSx, ...(problem && !hasSire ? errorRing : {}) }}>
            {sireLabel(calf, males, value) ?? <em>Sin confirmar</em>}
          </TableCell>
          <TableCell sx={{ ...textCellSx, ...(problem && value.method === null ? errorRing : {}) }}>
            {value.method ? METHOD_LABELS[value.method] : <em>—</em>}
          </TableCell>
          <TableCell sx={{ ...textCellSx, color: value.notes ? 'text.primary' : 'text.disabled' }}>{value.notes || 'Evidencia (opcional)'}</TableCell>
        </>
      )}
      <SheetGridStatusCell error={problem} warning={notice.warning} info={notice.info} />
    </TableRow>
  );
}

export default memo(PaternityRow);
