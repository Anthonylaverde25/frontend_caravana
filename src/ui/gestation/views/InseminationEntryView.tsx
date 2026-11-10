import { lazy } from 'react';
import { useNavigate, useParams } from 'react-router';
import InseminationEntryDialog from '../components/insemination-entry/InseminationEntryDialog';
import { diagnosisTrayPath } from '../components/tacto-start/tactoStart';

const ServicesHubView = lazy(() => import('./ServicesHubView'));

/**
 * `/gestation/service-orders/:orderId/inseminations`: "Cargar inseminaciones", a full-screen dialog
 * over the services hub. Closing it goes to the tray/hub, where the order is worked.
 */
export default function InseminationEntryView() {
  const navigate = useNavigate();
  const orderId = Number(useParams<{ orderId: string }>().orderId);

  return (
    <>
      <ServicesHubView />
      <InseminationEntryDialog key={orderId} orderId={orderId} onClose={() => navigate(diagnosisTrayPath(orderId))} />
    </>
  );
}
