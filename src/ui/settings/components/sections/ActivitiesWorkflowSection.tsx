import { useState } from 'react';
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useCompanyActivitiesDraft } from '@/ui/activities/components/useCompanyActivitiesDraft';
import SettingsSection from '../SettingsSection';
import SettingsDraftBar from '../SettingsDraftBar';
import ActivitiesFlowSteps from './activities/ActivitiesFlowSteps';
import ActivitiesGrid from './activities/ActivitiesGrid';

const subTitleSx = { fontSize: 'section', fontWeight: 600 } as const;

/**
 * The company's activity flow: the resulting steps, then the grid with use, order, start and end
 * of each activity. Changes stay in a draft; the floating bar saves or discards them.
 */
export default function ActivitiesWorkflowSection() {
  const { items, pipeline, changedIds, isDirty, isLoading, isPending, toggle, setInitial, setFinal, move, save, discard } = useCompanyActivitiesDraft();
  const [missing, setMissing] = useState(false);
  const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);

  // Validated on click: the company needs at least one activity.
  const handleSave = () => {
    if (pipeline.length === 0) {
      setMissing(true);
      return;
    }

    setMissing(false);
    save();
  };

  const handleDiscard = () => {
    setMissing(false);
    discard();
  };

  const pendingMessage = changedIds.size === 1 ? '1 actividad modificada' : `${changedIds.size} actividades modificadas`;

  return (
    <SettingsSection id="activities">
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : (
        <>
          <Stack component="section" aria-labelledby="activities-flow" spacing={1.5}>
            <Typography component="h3" id="activities-flow" sx={subTitleSx}>
              Flujo resultante
            </Typography>
            <ActivitiesFlowSteps pipeline={pipeline} />
          </Stack>

          <Stack component="section" aria-labelledby="activities-grid" spacing={1.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1}>
              <Typography component="h3" id="activities-grid" sx={subTitleSx}>
                Actividades ({items.length})
              </Typography>
              <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{pipeline.length} en uso{readOnly ? '' : ' · las flechas cambian el orden'}</Typography>
            </Stack>
            <ActivitiesGrid readOnly={readOnly} items={items} changedIds={changedIds} onToggle={toggle} onSetInitial={setInitial} onSetFinal={setFinal} onMove={move} />
          </Stack>

          {missing && (
            <Alert severity="warning" sx={{ fontSize: 'support', py: 0.5 }}>
              La empresa tiene que usar al menos una actividad.
            </Alert>
          )}

          {isDirty && <SettingsDraftBar message={pendingMessage} isPending={isPending} onDiscard={handleDiscard} onSave={handleSave} />}
        </>
      )}
    </SettingsSection>
  );
}
