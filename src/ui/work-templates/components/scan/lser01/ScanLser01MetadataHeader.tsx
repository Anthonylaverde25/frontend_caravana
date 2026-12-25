import React, { useEffect } from 'react';
import { Autocomplete, Box, Chip, Collapse, Stack, TextField, Typography } from '@mui/material';
import { ExpandLess as ExpandLessIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import type { Lser01OrderSheet } from '../../../templates/lser01/useLser01Order';
import { Lser01HeaderError, Lser01Metadata } from '../types';
import { orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';

interface ScanLser01MetadataHeaderProps {
  metadata: Lser01Metadata;
  onChange: <K extends keyof Lser01Metadata>(field: K, value: Lser01Metadata[K]) => void;
  /** The planned order the header points at, read from the records. */
  sheet: Lser01OrderSheet;
  isOpen?: boolean;
  onToggle?: () => void;
  headerErrors?: Lser01HeaderError[];
}

const errorFor = (errors: Lser01HeaderError[], field: string): string | undefined =>
  errors.filter((e) => e.field === field).map((e) => e.message).join(' ') || undefined;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Editable LSER-01 header (Potreros 2.8): the planned order (picked, never typed), the day the
 * bulls went out, the paddock and the bulls written in the box. The scan brings the printed IDs;
 * when one is unreadable the code or name read resolves it.
 */
export const ScanLser01MetadataHeader: React.FC<ScanLser01MetadataHeaderProps> = ({
  metadata,
  onChange,
  sheet,
  isOpen = true,
  onToggle,
  headerErrors = [],
}) => {
  const { data: paddocks = [] } = usePaddocks(true);
  const order = sheet.plannedOrders.find((o) => o.id === metadata.service_order_id) ?? null;
  const paddock = paddocks.find((p) => p.id === metadata.paddock_id) ?? null;
  const orderError = errorFor(headerErrors, 'service_order_id');
  const bullError = errorFor(headerErrors, 'toros');

  useEffect(() => {
    if (metadata.service_order_id !== null || !metadata.orden.trim()) return;
    // The code printed on the sheet; a simulated sheet names the order by one of its served batches.
    const byCode =
      sheet.plannedOrders.find((o) => same(o.code, metadata.orden)) ??
      sheet.plannedOrders.find(
        (o) => same(o.batch_name ?? '', metadata.orden) || (o.batches ?? []).some((b) => same(b.batch_name ?? '', metadata.orden))
      );
    if (byCode) onChange('service_order_id', byCode.id);
  }, [metadata.service_order_id, metadata.orden, sheet.plannedOrders, onChange]);

  useEffect(() => {
    if (metadata.paddock_id !== null || !metadata.potrero.trim()) return;
    const byName = paddocks.find((p) => same(p.name, metadata.potrero));
    if (byName) onChange('paddock_id', byName.id);
  }, [metadata.paddock_id, metadata.potrero, paddocks, onChange]);

  const orderHelper =
    orderError ??
    (order
      ? `${sheet.batches.map((b) => `${b.name} (ID ${b.id})`).join(' + ')} · toros planificados: ${sheet.bullTags.join(', ') || '—'}`
      : metadata.orden
        ? `Leído en la hoja: "${metadata.orden}". Elegí la orden planificada.`
        : undefined);

  const fields = (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2, pt: 2.5 }}>
      <Autocomplete
        sx={{ gridColumn: { lg: 'span 2' } }}
        options={sheet.plannedOrders}
        value={order}
        getOptionLabel={(option) => `${option.code} · ${orderBatchLabel(option)} (ID ${option.id})`}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        onChange={(_, value) => {
          onChange('service_order_id', value?.id ?? null);
          onChange('orden', value?.code ?? '');
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Orden de servicio planificada"
            size="small"
            required
            error={Boolean(orderError) || (!order && Boolean(metadata.orden))}
            helperText={orderHelper}
            InputLabelProps={{ shrink: true }}
          />
        )}
      />
      <TextField
        label="Fecha de salida de los toros"
        type="date"
        value={metadata.start_date}
        onChange={(e) => onChange('start_date', e.target.value)}
        size="small"
        fullWidth
        required
        error={Boolean(errorFor(headerErrors, 'start_date'))}
        helperText={errorFor(headerErrors, 'start_date')}
        InputLabelProps={{ shrink: true }}
      />
      <Autocomplete
        options={paddocks}
        value={paddock}
        getOptionLabel={(option) => `${option.name} (ID ${option.id})`}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        onChange={(_, value) => {
          onChange('paddock_id', value?.id ?? null);
          onChange('potrero', value?.name ?? '');
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Potrero"
            size="small"
            error={Boolean(errorFor(headerErrors, 'paddock_id'))}
            helperText={
              errorFor(headerErrors, 'paddock_id') ??
              (!paddock && metadata.potrero
                ? `Leído: "${metadata.potrero}". Elegí el potrero o dejalo vacío.`
                : `Vacío = ${sheet.paddock ? `el de la orden (${sheet.paddock.name})` : 'donde está el lote'}`)
            }
            InputLabelProps={{ shrink: true }}
          />
        )}
      />
      <Autocomplete
        sx={{ gridColumn: { lg: 'span 2' } }}
        multiple
        freeSolo
        options={sheet.bullTags}
        value={metadata.toros}
        onChange={(_, value) => onChange('toros', value.map((tag) => String(tag).trim()).filter(Boolean))}
        renderTags={(value, getTagProps) =>
          value.map((tag, index) => (
            <Chip {...getTagProps({ index })} key={tag} size="small" label={tag} sx={{ fontFamily: 'monospace', fontWeight: 600 }} />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            label="Toros que salieron"
            size="small"
            required
            error={Boolean(bullError)}
            helperText={bullError ?? 'Los no tachados en la hoja más los escritos a mano. Enter para agregar.'}
            InputLabelProps={{ shrink: true }}
          />
        )}
      />
      <TextField
        label="Responsable"
        value={metadata.responsable}
        onChange={(e) => onChange('responsable', e.target.value)}
        size="small"
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        sx={{ gridColumn: { lg: 'span 3' } }}
        label="Observaciones"
        value={metadata.observaciones}
        onChange={(e) => onChange('observaciones', e.target.value)}
        size="small"
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
    </Box>
  );

  if (!onToggle) {
    return fields;
  }

  const chip = (label: string, ok: boolean) => (
    <Chip size="small" variant="outlined" color={ok ? 'primary' : 'warning'} label={label} sx={{ fontWeight: 600, height: 24, borderRadius: '4px' }} />
  );

  return (
    <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
        onClick={onToggle}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <Box sx={{ pl: 1.5, borderLeft: '3px solid', borderLeftColor: 'primary.main' }}>
            <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 1 }}>
              Inicio de Servicio (LSER-01)
            </Typography>
          </Box>
          {chip(order ? `Orden: ${order.code}` : metadata.orden ? `Orden leída: ${metadata.orden}` : 'Sin orden', Boolean(order))}
          {chip(metadata.toros.length > 0 ? `Toros: ${metadata.toros.join(', ')}` : 'Sin toros', metadata.toros.length > 0)}
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {isOpen ? 'Ocultar Encabezado' : 'Editar Encabezado'}
          </Typography>
          {isOpen ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </Stack>
      </Box>
      <Collapse in={isOpen}>{fields}</Collapse>
    </Box>
  );
};

export default ScanLser01MetadataHeader;
