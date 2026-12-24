import React from 'react';
import { Chip } from '@mui/material';
import StatusTag from '@/components/status-tag/StatusTag';
import { TRANSFER_ORDER_STATUS_LABELS, TransferOrderStatus } from '@/features/transfer-orders/types';
import { TRANSFER_ORDER_STATUS_TONE } from './transferOrderStatusTone';

export const TransferOrderStatusChip: React.FC<{ status: TransferOrderStatus }> = ({ status }) => (
  <StatusTag tone={TRANSFER_ORDER_STATUS_TONE[status]}>{TRANSFER_ORDER_STATUS_LABELS[status]}</StatusTag>
);

export default TransferOrderStatusChip;

/** Marks an order registered after the movement had already happened in the field. */
export const TransferOrderKindChip: React.FC<{ size?: 'small' | 'medium' }> = ({ size = 'small' }) => (
  <Chip
    size={size}
    variant="outlined"
    label="Registrada"
    sx={{ fontWeight: 500, fontSize: 'min' }}
  />
);
