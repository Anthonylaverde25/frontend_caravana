import { Fragment } from 'react';
import { Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ActivityDraft } from '@/ui/activities/components/useCompanyActivitiesDraft';

/** Where an activity sits in the flow, under its name. */
const roleOf = (step: ActivityDraft): string => {
  if (step.isInitial && step.isFinal) return 'Inicial y último destino';
  if (step.isInitial) return 'Inicial';
  if (step.isFinal) return 'Último destino';

  return 'Intermedia';
};

/** The resulting flow as numbered steps joined by arrows: the activities in use, in their order. */
export default function ActivitiesFlowSteps({ pipeline }: { pipeline: ActivityDraft[] }) {
  if (pipeline.length === 0) {
    return <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Ninguna actividad en uso.</Typography>;
  }

  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.25 }}>
      {pipeline.map((step, index) => (
        <Fragment key={step.id}>
          {index > 0 && (
            <Box component="li" aria-hidden="true" sx={{ display: 'flex', color: 'text.secondary' }}>
              <FuseSvgIcon size={20}>heroicons-outline:arrow-right</FuseSvgIcon>
            </Box>
          )}
          <Box
            component="li"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.75, py: 1.25, border: 1, borderColor: 'divider', borderRadius: '8px' }}
          >
            <Box
              component="span"
              sx={{
                width: 24,
                height: 24,
                borderRadius: '12px',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {index + 1}
            </Box>
            <Box component="span">
              <Box component="span" sx={{ display: 'block', fontWeight: 600, fontSize: '0.875rem' }}>
                {step.name}
              </Box>
              <Box component="span" sx={{ display: 'block', fontSize: '0.75rem', color: 'text.secondary' }}>
                {roleOf(step)}
              </Box>
            </Box>
          </Box>
        </Fragment>
      ))}
    </Box>
  );
}
