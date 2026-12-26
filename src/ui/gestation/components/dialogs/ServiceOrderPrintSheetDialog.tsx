import PrintSheetTheme from '@/components/print-sheet/PrintSheetTheme';
import React, { useRef, useMemo } from 'react';
import {
  Dialog,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Box,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Stack
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useReactToPrint } from 'react-to-print';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { ServiceOrder, firstServedBatchId, orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';
import { useBatch } from '@/features/batches/hooks/useBatch';
import { useFarms } from '@/features/partners/hooks/useFarms';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { serviceOrderShareText } from '@/core/service-orders/domain/rules/serviceOrderShareText';
import { serviceOrderRepository } from '@/features/gestation/serviceOrderRepository';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import { TemplateMON01 } from '@/ui/work-templates/templates/mon01';
import { ANY_SUPPLIER } from '@/core/partners/domain/entities/PartnerRole';

interface ServiceOrderPrintSheetDialogProps {
  open: boolean;
  onClose: () => void;
  order: ServiceOrder | null;
  caravans: any[];
  autoShare?: boolean;
}

/**
 * ServiceOrderPrintSheetDialog Component
 * Full-screen printable sheet viewer for Service Order details, optimized for A4 paper and PDF downloads.
 */
const ServiceOrderPrintSheetDialog: React.FC<ServiceOrderPrintSheetDialogProps> = ({
  open,
  onClose,
  order,
  caravans,
  autoShare = false
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [isSharing, setIsSharing] = React.useState(false);

  // Retrieve company info
  const { activeCompanyId, companies } = useCompany();
  const activeCompany = useMemo(() => {
    return companies?.find((c) => c.id === activeCompanyId) || null;
  }, [companies, activeCompanyId]);

  // Fetch batch details from the order's batch_id
  const { data: batch, isLoading: isLoadingBatch } = useBatch(firstServedBatchId(order) ?? undefined);
  const { data: allFarms = [], isLoading: isLoadingFarms } = useFarms();
  const { data: providers = [], isLoading: isLoadingProviders } = usePartners(ANY_SUPPLIER);

  // Find farm and provider related to batch
  const farm = useMemo(() => {
    if (!batch?.farm_id) return null;
    return allFarms.find((f) => f.id === batch.farm_id);
  }, [allFarms, batch?.farm_id]);

  const provider = useMemo(() => {
    if (!batch?.provider_id) return null;
    return providers.find((p) => p.id === batch.provider_id);
  }, [providers, batch?.provider_id]);

  const loading = isLoadingBatch || isLoadingFarms || isLoadingProviders;

  // Setup WhatsApp sending configuration
  const handleSendWhatsApp = async () => {
    const element = printAreaRef.current;
    if (!element || !order) return;

    setIsSharing(true);

    const opt = {
      margin: [8, 8, 8, 8] as [number, number, number, number],
      filename: `Orden_Servicio_${order.code || 'Doc'}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        logging: false,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
    };

    try {
      toast.info("Generando y preparando el PDF de la orden...");
      const pdfBlob = await html2pdf().set(opt).from(element).outputPdf('blob');
      
      const pdfUrl = await serviceOrderRepository.uploadSheet(order.id, pdfBlob, `Orden_Servicio_${order.code}.pdf`);
      const place = { batchName: orderBatchLabel(order), farmName: batch?.farm_name || farm?.name || '' };
      const text = serviceOrderShareText(order, place, caravans, pdfUrl);

      const whatsappUrl = `https://api.whatsapp.com/send?phone=5491128601715&text=${encodeURIComponent(text)}`;
      window.open(whatsappUrl, '_blank');
      toast.success("Redirigiendo a WhatsApp...");
    } catch (error) {
      console.error(error);
      toast.error("Error al generar o subir el PDF de la orden");
    } finally {
      setIsSharing(false);
    }
  };

  // Trigger autoShare if requested and data is fully loaded
  React.useEffect(() => {
    if (open && autoShare && order && !loading && caravans.length > 0 && batch && !isSharing) {
      handleSendWhatsApp().then(() => {
        onClose();
      });
    }
  }, [open, autoShare, order, loading, caravans, batch]);

  // Setup printing configuration using react-to-print
  const handlePrint = useReactToPrint({
    contentRef: printAreaRef,
    documentTitle: `Orden_de_Servicio_${order?.code || 'Doc'}`,
    pageStyle: `
      @page { size: portrait; margin: 8mm; }
      @media print {
        body { -webkit-print-color-adjust: exact; }
      }
    `,
  });

  // Setup PDF download configuration using html2pdf
  const handleDownload = () => {
    const element = printAreaRef.current;
    if (!element) return;

    const opt = {
      margin: [8, 8, 8, 8] as [number, number, number, number],
      filename: `Orden_Servicio_${order?.code || 'Doc'}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: {
        scale: 3,
        useCORS: true,
        letterRendering: true,
        logging: false,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
    >
      {/* Top Navbar */}
      <AppBar sx={{ position: 'relative', bgcolor: '#faf9f6', color: 'text.primary', boxShadow: 'none', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onClose}
            aria-label="close"
            sx={{ mr: 2, color: 'text.secondary' }}
          >
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1, fontWeight: 800, color: 'text.primary' }} variant="h6" component="div">
            Vista de Documento - Orden de Servicio: {order?.code || 'Cargando...'}
          </Typography>
          {!loading && order && (
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                color="success"
                disabled={isSharing}
                startIcon={isSharing ? <CircularProgress size={16} color="inherit" /> : <FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
                onClick={handleSendWhatsApp}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderColor: '#25D366',
                  color: '#25D366',
                  '&:hover': {
                    borderColor: '#128C7E',
                    bgcolor: 'rgba(37, 211, 102, 0.04)'
                  }
                }}
              >
                {isSharing ? 'Preparando...' : 'Enviar a WhatsApp'}
              </Button>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<DownloadIcon />}
                onClick={handleDownload}
                sx={{ textTransform: 'none', fontWeight: 700 }}
              >
                Descargar PDF
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<PrintIcon />}
                onClick={handlePrint}
                sx={{ textTransform: 'none', fontWeight: 800 }}
              >
                Imprimir Documento
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      {/* Main Canvas View */}
      <Box sx={{
        flexGrow: 1,
        bgcolor: '#edf2f6',
        p: { xs: 2, md: 4 },
        display: 'flex',
        justifyContent: 'center',
        overflowY: 'auto',
        backgroundImage: 'radial-gradient(#d8dde6 0.5px, transparent 0.5px)',
        backgroundSize: '20px 20px',
        minHeight: 'calc(var(--page-height, 100vh) - 64px)'
      }}>
        {loading || !order ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Preparando vista previa del documento...
            </Typography>
          </Box>
        ) : (
          <PrintSheetTheme>
            <TemplateMON01
              order={order}
              batch={batch}
              farm={farm}
              activeCompany={activeCompany}
              caravans={caravans}
              printAreaRef={printAreaRef}
            />
          </PrintSheetTheme>
        )}
      </Box>
    </Dialog>
  );
};

export default ServiceOrderPrintSheetDialog;
