import React from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import type { ServiceOrderHistory, ServiceOrderServedBatch } from '@/features/gestation/hooks/useServiceOrders';
import { batchJoinedText, serviceOrderTimeline } from '../../utils/serviceOrderTimeline';
import { VERDICT_SHORT_LABELS, formatDay } from '../../utils/reproductiveVerdict';

const STATUS_LABELS: Record<string, string> = {
  PLANNED: 'Planificada',
  DRAFT: 'Borrador',
  APPROVED: 'En servicio',
  BULLS_WITHDRAWN: 'Torada retirada',
  SERVICE_ENDED: 'Servicio finalizado',
  SUCCESS: 'Cerrada',
  REJECTED: 'Rechazada',
  CANCELLED: 'Anulada',
};

function statusLabel(status: string | null): string {
  if (!status) return '—';
  return STATUS_LABELS[status] ?? status;
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const parsed = new Date(value.includes('T') ? value : value.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function describeEntry(entry: ServiceOrderHistory): string {
  const meta = entry.action_metadata;
  const action = typeof meta?.action === 'string' ? meta.action : null;

  if (action === 'assignee_changed') {
    const fromName = typeof meta?.from_name === 'string' ? meta.from_name : null;
    const toName = typeof meta?.to_name === 'string' ? meta.to_name : null;

    if (toName && fromName) return `Responsable cambiado de ${fromName} a ${toName}`;
    if (toName) return `Responsable asignado: ${toName}`;
    if (fromName) return `Responsable quitado (era ${fromName})`;

    return 'Responsable actualizado';
  }

  if (action === 'whatsapp_notified') {
    const employeeName = typeof meta?.employee_name === 'string' ? meta.employee_name : 'personal';
    return `Orden comunicada por WhatsApp a ${employeeName}`;
  }

  if (action === 'tacto_corrected') {
    const verdict = (value: unknown) => VERDICT_SHORT_LABELS[value as keyof typeof VERDICT_SHORT_LABELS]?.toLowerCase() ?? '—';

    return `Corrección del tacto del ${formatDay(String(meta?.diagnosis_date))} · ${meta?.identification}: de ${verdict(meta?.from_verdict)} a ${verdict(meta?.to_verdict)}`;
  }

  const to = statusLabel(entry.to_status);
  if (!entry.from_status) return `Orden creada (${to})`;
  if (entry.from_status === entry.to_status) return to;

  return `${statusLabel(entry.from_status)} → ${to}`;
}

interface ServiceOrderHistoryTimelineProps {
  history?: ServiceOrderHistory[];
  /** The batches of the order: the ones that joined later are told in its history. */
  batches?: ServiceOrderServedBatch[];
}

/**
 * Audit timeline of a service order: status transitions, batches that joined it, staff assignment changes, and WhatsApp
 * notifications in chronological order.
 */
export const ServiceOrderHistoryTimeline: React.FC<ServiceOrderHistoryTimelineProps> = ({ history = [], batches = [] }) => {
  if (history.length === 0) return null;

  const items = serviceOrderTimeline(history, batches);

  return (
    <>
      <Divider sx={{ my: 2.5 }} />
      <Box>
        <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary' }}>
          Historial de la Orden
        </Typography>
        <Stack spacing={0} sx={{ mt: 0.75 }}>
          {items.map((item, index) => (
            <Box key={item.key} sx={{ display: 'flex', gap: 1.5 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.6 }}>
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: 'primary.main' }} />
                {index < items.length - 1 && <Box sx={{ width: 2, flexGrow: 1, bgcolor: 'divider', my: 0.5 }} />}
              </Box>
              <Box sx={{ pb: 1.5, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'support' }}>
                  {item.kind === 'ENTRY' ? describeEntry(item.entry) : batchJoinedText(item.batch)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.kind === 'ENTRY'
                    ? `${formatDateTime(item.entry.created_at)}${item.entry.action_user?.name ? ` · ${item.entry.action_user.name}` : ''}`
                    : formatDay(item.day)}
                </Typography>
                {item.kind === 'ENTRY' && item.entry.action_reason && (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', fontSize: 'support' }}>
                    «{item.entry.action_reason}»
                  </Typography>
                )}
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </>
  );
};

export default ServiceOrderHistoryTimeline;
