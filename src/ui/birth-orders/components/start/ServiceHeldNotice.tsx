import React from 'react';
import { useNavigate } from 'react-router';
import { Alert, Link } from '@mui/material';
import type { ServiceHeldOrder } from '@/core/birth-orders/domain/entities/ServiceOrderHold';

/**
 * Why some pregnant females are not on the screen: first their service order closes, with its
 * diagnosis, then comes the calving season. Each order links to where it is closed.
 */
export const ServiceHeldNotice: React.FC<{ orders: ServiceHeldOrder[] }> = ({ orders }) => {
  const navigate = useNavigate();
  const count = orders.reduce((sum, order) => sum + order.count, 0);

  if (count === 0) return null;

  return (
    <Alert severity="warning" sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}>
      {count === 1 ? '1 vientre preñado no entra' : `${count} vientres preñados no entran`} todavía:{' '}
      {orders.length === 1 ? 'su orden de servicio sigue abierta' : 'sus órdenes de servicio siguen abiertas'} (
      {orders.map((order, index) => (
        <React.Fragment key={order.orderId}>
          {index > 0 && ', '}
          <Link
            component="button"
            type="button"
            underline="hover"
            onClick={() => navigate(`/gestation/services/conventional?orderId=${order.orderId}`)}
            sx={{ fontSize: 'inherit', fontWeight: 600, verticalAlign: 'baseline' }}
          >
            {order.code}
          </Link>
        </React.Fragment>
      ))}
      ). {orders.length === 1 ? 'Cerrala' : 'Cerralas'} con su diagnóstico para seguir con la parición.
    </Alert>
  );
};

export default ServiceHeldNotice;
