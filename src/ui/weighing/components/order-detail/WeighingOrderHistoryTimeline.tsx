import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { WeighingOrderHistoryEntry } from '@/core/weighing/domain/entities/Weighing';

const STATUS_LABELS: Record<string, string> = {
	DRAFT: 'Borrador',
	ISSUED: 'Emitida',
	PARTIAL: 'Parcial',
	EXECUTED: 'Ejecutada',
	CLOSED_INCOMPLETE: 'Cerrada incompleta',
	CANCELLED: 'Anulada'
};

function formatDateTime(iso: string | null): string {
	if (!iso) return '—';

	const date = new Date(iso);

	if (Number.isNaN(date.getTime())) return iso;

	return date.toLocaleString('es-AR', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
}

function describeEntry(entry: WeighingOrderHistoryEntry): string {
	const meta = entry.metadata;

	if (meta?.action === 'assignee_changed') {
		if (meta.to_name && meta.from_name) return `Responsable cambiado de ${meta.from_name} a ${meta.to_name}`;

		if (meta.to_name) return `Responsable asignado: ${meta.to_name}`;

		if (meta.from_name) return `Responsable quitado (era ${meta.from_name})`;

		return 'Responsable actualizado';
	}

	if (meta?.action === 'whatsapp_notified') {
		return `Orden comunicada por WhatsApp a ${meta.employee_name ?? 'personal'}`;
	}

	if (entry.notes) {
		return entry.notes;
	}

	const to = STATUS_LABELS[entry.to_status] ?? entry.to_status;

	if (entry.from_status === null) {
		return `Orden creada (${to})`;
	}

	const from = STATUS_LABELS[entry.from_status] ?? entry.from_status;

	return entry.from_status === entry.to_status ? to : `${from} → ${to}`;
}

/**
 * Chronological timeline of events recorded on a weighing order, including staff assignment
 * changes (`assignee_changed`) and WhatsApp notifications (`whatsapp_notified`).
 */
export const WeighingOrderHistoryTimeline: React.FC<{ history: WeighingOrderHistoryEntry[] }> = ({ history }) => {
	if (history.length === 0) {
		return null;
	}

	return (
		<Box>
			<Typography
				variant="overline"
				sx={{ fontWeight: 600, color: 'text.secondary' }}
			>
				Historial
			</Typography>
			<Stack
				spacing={0}
				sx={{ mt: 0.5 }}
			>
				{history.map((entry, index) => (
					<Box
						key={entry.id}
						sx={{ display: 'flex', gap: 1.5 }}
					>
						<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.6 }}>
							<Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main' }} />
							{index < history.length - 1 && (
								<Box sx={{ width: 2, flexGrow: 1, bgcolor: 'divider', my: 0.5 }} />
							)}
						</Box>
						<Box sx={{ pb: 1.5 }}>
							<Typography
								variant="body2"
								sx={{ fontWeight: 600 }}
							>
								{describeEntry(entry)}
							</Typography>
							<Typography
								variant="caption"
								color="text.secondary"
							>
								{formatDateTime(entry.created_at)}
								{entry.action_user?.name ? ` · ${entry.action_user.name}` : ''}
							</Typography>
						</Box>
					</Box>
				))}
			</Stack>
		</Box>
	);
};

export default WeighingOrderHistoryTimeline;
