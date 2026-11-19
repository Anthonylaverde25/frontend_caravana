import React from 'react';
import { Box, Divider, IconButton, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { EntryOrder } from '@/features/entry-orders/types';
import DestinationBatchField from '@/ui/batches/components/external/destination/DestinationBatchField';
import DistributionLineRow from '@/ui/batches/components/external/destination/DistributionLineRow';
import { type BatchKey, TRANSIT } from './receptionDestinations';
import type { DestinationChoice, ReceptionDestination } from './useReceptionDestination';

interface ReceptionDestinationBlockProps {
  order: EntryOrder;
  destination: ReceptionDestination;
  /** The head of each batch already known by caravan: "· 3 cab.". */
  countOf?: (key: BatchKey) => number;
  /** "Recibir": no caravans, so distributing is only by count. */
  byCountOnly?: boolean;
}

const LotLine: React.FC<{ name: string; count: number; muted?: boolean; onRemove?: () => void }> = ({ name, count, muted, onRemove }) => (
  <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minWidth: 0 }}>
    <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: '0.85rem', color: muted ? 'text.secondary' : 'text.primary' }} noWrap>
      {name}
      {count > 0 && (
        <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 400 }}>
          {' '}
          · {count} cab.
        </Typography>
      )}
    </Typography>
    {onRemove && (
      <Tooltip title="Quitar lote">
        <IconButton size="small" onClick={onRemove} sx={{ p: 0.25, color: 'text.disabled' }}>
          <FuseSvgIcon size={14}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Tooltip>
    )}
  </Stack>
);

/**
 * "Destino" of a reception, decided at the chute. "Lote único" first — the whole troop to one batch,
 * picked in one click —; "Por categoría": a batch per category line (and sex), shown only when the
 * troop has more than one; or "Por animal": the batches of this reception, and each caravan picks
 * its own in the grid ("Lote"). Without a batch the animals go to the order's transit batch.
 */
export const ReceptionDestinationBlock: React.FC<ReceptionDestinationBlockProps> = ({ order, destination, countOf, byCountOnly = false }) => {
  const transitName = destination.nameOf(TRANSIT);
  const subtitle = order.head_count != null ? `Toda la tropa · ${order.head_count} cab.` : 'Toda la tropa';

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', mb: 1 }}>
        Destino
      </Typography>

      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={destination.choice}
        onChange={(_, next: DestinationChoice | null) => next && destination.setChoice(next)}
        sx={{ mb: 1.25, '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
      >
        <ToggleButton value="SINGLE">Lote único</ToggleButton>
        {destination.categorizable && (
          <ToggleButton value="BY_CATEGORY">{destination.bySexOnly ? 'Por sexo' : 'Por categoría'}</ToggleButton>
        )}
        <ToggleButton value="BY_ANIMAL">Por animal</ToggleButton>
      </ToggleButtonGroup>

      {destination.choice === 'BY_CATEGORY' && destination.bySexOnly ? (
        <Stack spacing={1.25}>
          {destination.lines[0]?.purchaseLabel && (
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
              {destination.lines[0].purchaseLabel}
            </Typography>
          )}
          {(['M', 'H'] as const).map((sex) => (
            <DestinationBatchField
              key={sex}
              label={sex === 'M' ? 'Machos' : 'Hembras'}
              value={destination.batchOfSex(sex)}
              batches={destination.ownBatches}
              subtitle={`${destination.lines[0]?.categoryName ?? 'Ternero'} · ${sex === 'M' ? 'machos' : 'hembras'}`}
              emptyLabel="Sin lote (tránsito)"
              fallbackName={(() => {
                const id = destination.batchOfSex(sex);

                return id != null ? destination.savedNames[id] : null;
              })()}
              onChange={(batchId) => destination.setBatchOfSex(sex, batchId)}
            />
          ))}
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
            {byCountOnly ? 'Indicá abajo cuántas cabezas fueron a cada lote.' : 'Cada caravana va al lote de su sexo. Sin lote, va a tránsito.'}
          </Typography>
        </Stack>
      ) : destination.choice === 'BY_CATEGORY' ? (
        <Stack spacing={1.25} sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', p: 1.25 }}>
          {destination.lines.map((line, index) => (
            <React.Fragment key={line.position}>
              {index > 0 && <Divider />}
              <DistributionLineRow
                line={line}
                composition={destination.composition}
                rules={destination.rules.filter((r) => r.category_position === line.position)}
                batches={destination.ownBatches}
                batchNames={destination.savedNames}
                onChange={(lineRules) => destination.setLineRules(line.position, lineRules)}
                emptyLabel="Sin lote (tránsito)"
              />
            </React.Fragment>
          ))}
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
            {byCountOnly
              ? 'Indicá abajo cuántas cabezas fueron a cada lote.'
              : 'Cada caravana va al lote de su categoría y sexo. Una categoría sin lote va a tránsito.'}
          </Typography>
        </Stack>
      ) : destination.choice === 'SINGLE' ? (
        <DestinationBatchField
          label="Lote destino"
          value={destination.singleBatchId}
          batches={destination.ownBatches}
          subtitle={subtitle}
          emptyLabel="Elegí un lote"
          fallbackName={destination.singleBatchId != null ? destination.savedNames[destination.singleBatchId] : null}
          helperText={destination.singleBatchId == null ? `Sin lote, entra a ${transitName}.` : undefined}
          onChange={destination.pickSingle}
        />
      ) : (
        <Stack spacing={1}>
          {destination.lots.length > 0 && (
            <Stack spacing={0.5} sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', p: 1.25 }}>
              {destination.lots.map((id) => (
                <LotLine key={id} name={destination.nameOf(id)} count={countOf?.(id) ?? 0} onRemove={() => destination.removeLot(id)} />
              ))}
              {(countOf?.(TRANSIT) ?? 0) > 0 && <LotLine name={`${transitName} (tránsito)`} count={countOf?.(TRANSIT) ?? 0} muted />}
            </Stack>
          )}
          <DestinationBatchField
            label="Agregar lote"
            value={null}
            batches={destination.ownBatches.filter((b) => !destination.lots.includes(b.id))}
            subtitle="Un lote más para esta recepción"
            emptyLabel={destination.lots.length === 0 ? 'Elegí el primer lote' : 'Elegí otro lote'}
            onChange={destination.addLot}
          />
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
            {byCountOnly
              ? 'Indicá abajo cuántas cabezas fueron a cada lote.'
              : 'Cada caravana elige su lote en la columna «Lote». Sin lote, va a tránsito.'}
          </Typography>
        </Stack>
      )}

      {destination.changed && destination.rules.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, lineHeight: 1.3 }}>
          Al registrar, queda como destino de la orden para lo que se reciba desde ahora.
        </Typography>
      )}
    </Box>
  );
};

export default ReceptionDestinationBlock;
