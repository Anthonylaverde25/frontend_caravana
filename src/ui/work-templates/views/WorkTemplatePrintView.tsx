import PrintSheetTheme from '@/components/print-sheet/PrintSheetTheme';
import React, { useState } from 'react';
import { Box, CircularProgress, Typography, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import { WorkTemplatePrintProvider, useWorkTemplatePrint } from '@/contexts/WorkTemplatePrintContext';
import WorkTemplatePrintToolbar from '../components/WorkTemplatePrintToolbar';
import FastApiAiTestDialog from '../components/FastApiAiTestDialog';
import { TemplateING01, Ing01ConfigDrawer } from '../templates/ing01';
import { TemplateMON01, Mon01ConfigDrawer } from '../templates/mon01';
import { TemplateTOR01, Tor01ConfigDrawer } from '../templates/tor01';
import { TemplateLSER01, Lser01ConfigDrawer, Lser01HeaderProvider } from '../templates/lser01';
import { TemplateDEST01, Dest01ConfigDrawer, Dest01PrintProvider } from '../templates/dest01';
import { TemplateCACT01, Cact01ConfigDrawer, Cact01PrintProvider } from '../templates/cact01';
import Cact01OrderToolbarActions from '../templates/cact01/Cact01OrderToolbarActions';
import Dest01OrderToolbarActions from '../templates/dest01/Dest01OrderToolbarActions';
import { TemplatePAR01, Par01ConfigDrawer, Par01PrintProvider } from '../templates/par01';
import { TemplateING02, Ing02ConfigDrawer, Ing02PrintProvider, Ing02OrderToolbarActions } from '../templates/ing02';
import { TemplateING03, Ing03OrderToolbarActions } from '../templates/ing03';
import Par01OrderToolbarActions from '../templates/par01/Par01OrderToolbarActions';
import { TemplateREP01 } from '../templates/rep01';
import { TemplateREP02 } from '../templates/rep02';
import { TemplateGeneric } from '../templates/generic';

/**
 * WorkTemplatePrintContent Component
 * Renders the actual content of the printable work template view, using the context.
 */
const WorkTemplatePrintContent: React.FC = () => {
  const { code, template, order, isLoading, error, handleBack } = useWorkTemplatePrint();

  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState(false);

  // FastAPI AI test integration
  const [isTestingAI, setIsTestingAI] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleTestAI = async () => {
    setIsTestingAI(true);
    try {
      const response = await axios.post('/api/fastapi/templates/process', {
        template_code: code || 'ING-01',
        service_order_id: order?.id || null
      });
      setAiResult(response.data);
      setIsDialogOpen(true);
    } catch (err: any) {
      console.error('FastAPI AI Service Error:', err);
      setAiResult({
        success: false,
        message: err?.response?.data?.detail || 'No se pudo conectar con el microservicio Jhoangel AI (FastAPI).'
      });
      setIsDialogOpen(true);
    } finally {
      setIsTestingAI(false);
    }
  };

  const renderTemplateComponent = () => {
    switch (code) {
      case 'TOR-01':
        return <TemplateTOR01 />;
      case 'LSER-01':
        return <TemplateLSER01 />;
      case 'DEST-01':
        return <TemplateDEST01 />;
      case 'CACT-01':
        return <TemplateCACT01 />;
      case 'PAR-01':
        return <TemplatePAR01 />;
      case 'MON-01':
      case 'SER-01':
        return <TemplateMON01 />;
      case 'REP-01':
        return <TemplateREP01 />;
      case 'REP-02':
        return <TemplateREP02 />;
      case 'ING-01':
        return <TemplateING01 />;
      case 'ING-02':
        return <TemplateING02 />;
      case 'ING-03':
        return <TemplateING03 />;
      default:
        return <TemplateGeneric />;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (error || !template) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <Typography variant="h6" color="error">
          Error al cargar la plantilla de trabajo
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {error || 'No se encontró la plantilla solicitada.'}
        </Typography>
        <Button variant="outlined" onClick={handleBack} startIcon={<ArrowBackIcon />}>
          Volver
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#edf2f6' }}>
      {/* Top Navbar Toolbar Component */}
      <WorkTemplatePrintToolbar
        onOpenConfig={() => setIsConfigDrawerOpen(true)}
        onTestAI={handleTestAI}
        isTestingAI={isTestingAI}
        extraActions={
          code === 'CACT-01' ? (
            <Cact01OrderToolbarActions />
          ) : code === 'DEST-01' ? (
            <Dest01OrderToolbarActions />
          ) : code === 'PAR-01' ? (
            <Par01OrderToolbarActions />
          ) : code === 'ING-02' ? (
            <Ing02OrderToolbarActions />
          ) : code === 'ING-03' ? (
            <Ing03OrderToolbarActions />
          ) : null
        }
      />

      {/* Main Clean Printable Canvas */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justify: 'flex-start',
          p: { xs: 2, sm: 4 },
          overflowY: 'auto',
          bgcolor: '#edf2f6',
          width: '100%'
        }}
      >
        <PrintSheetTheme>{renderTemplateComponent()}</PrintSheetTheme>
      </Box>

      {/* FastAPI Jhoangel AI Test Result Modal Component */}
      <FastApiAiTestDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        isTestingAI={isTestingAI}
        aiResult={aiResult}
      />

      {/* Render Template Specific Configuration Drawers */}
      {code === 'ING-01' && (
        <Ing01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {(code === 'MON-01' || code === 'SER-01') && (
        <Mon01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'TOR-01' && (
        <Tor01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'LSER-01' && (
        <Lser01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'DEST-01' && (
        <Dest01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'PAR-01' && (
        <Par01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'ING-02' && (
        <Ing02ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
      {code === 'CACT-01' && (
        <Cact01ConfigDrawer
          open={isConfigDrawerOpen}
          onClose={() => setIsConfigDrawerOpen(false)}
        />
      )}
    </Box>
  );
};

/**
 * WorkTemplatePrintView Component
 * Dedicated full-screen printable page for a Work Template by Code.
 * Enveloped in the WorkTemplatePrintProvider.
 */
const WorkTemplatePrintView: React.FC = () => {
  return (
    <WorkTemplatePrintProvider>
      <Lser01HeaderProvider>
        <Dest01PrintProvider>
          <Cact01PrintProvider>
            <Par01PrintProvider>
              <Ing02PrintProvider>
                <WorkTemplatePrintContent />
              </Ing02PrintProvider>
            </Par01PrintProvider>
          </Cact01PrintProvider>
        </Dest01PrintProvider>
      </Lser01HeaderProvider>
    </WorkTemplatePrintProvider>
  );
};

export default WorkTemplatePrintView;
