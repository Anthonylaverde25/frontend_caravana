import React from 'react';
import { Chip } from '@mui/material';
import StatusTag from '@/components/status-tag/StatusTag';
import { EXIT_ORDER_STATUS_LABELS, ExitOrderStatus } from '@/features/exit-orders/types';
import { EXIT_ORDER_STATUS_TONE } from './exitOrderStatusTone';

export const ExitOrderStatusChip: React.FC<{ status: ExitOrderStatus }> = ({ status }) => (
	<StatusTag tone={EXIT_ORDER_STATUS_TONE[status]}>{EXIT_ORDER_STATUS_LABELS[status]}</StatusTag>
);

/** Loaded after the animals already left: it never went through "Emitida". */
export const ExitOrderRegisteredChip: React.FC = () => (
	<Chip
		size="small"
		variant="outlined"
		label="Registrada"
		sx={{ fontWeight: 500, fontSize: 'min' }}
	/>
);

/** Animals left and no DTE was loaded: a reminder, never a block. */
export const WithoutDteChip: React.FC = () => <StatusTag tone="attention">Sin DTE</StatusTag>;

export default ExitOrderStatusChip;
