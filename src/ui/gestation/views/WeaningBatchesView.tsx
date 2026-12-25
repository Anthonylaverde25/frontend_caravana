import React, { useState } from 'react';
import { Stack, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useNavigate } from 'react-router';
import WeaningBatchesPanel from '../components/weaning-batches/WeaningBatchesPanel';

export const WeaningBatchesView: React.FC = () => {
  const navigate = useNavigate();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <ViewLayout
      title="Lotes de Destete"
      subtitle="Supervisión zootécnica, pesaje de desmadre y acostumbramiento de terneros"
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            onClick={() => navigate('/work-templates/DEST-01')}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '6px',
              px: 2,
            }}
          >
            Planilla DEST-01 en blanco
          </Button>

          <Button
            variant="outlined"
            onClick={() => navigate('/gestation/births?tab=orders')}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '6px',
              px: 2,
            }}
          >
            Órdenes de Destete
          </Button>

          <Button
            variant="contained"
            onClick={() => setIsCreateOpen(true)}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '6px',
              px: 2.5,
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            Nuevo Lote de Destete
          </Button>
        </Stack>
      }
    >
      <WeaningBatchesPanel
        isCreateOpen={isCreateOpen}
        onOpenCreate={() => setIsCreateOpen(true)}
        onCloseCreate={() => setIsCreateOpen(false)}
      />
    </ViewLayout>
  );
};

export default WeaningBatchesView;
