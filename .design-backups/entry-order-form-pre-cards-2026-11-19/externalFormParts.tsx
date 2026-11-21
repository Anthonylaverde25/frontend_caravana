import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { UseFormReturn } from 'react-hook-form';
import type { ExternalBatchFormInput, ExternalBatchFormValues } from './externalBatchSchema';

export type ExternalBatchForm = UseFormReturn<ExternalBatchFormInput, unknown, ExternalBatchFormValues>;

/** Whether any of these values is filled in. */
export const hasValue = (...values: unknown[]): boolean => values.some((value) => value !== '' && value != null);

/**
 * The filled input of "Alta Rápida de Lote" (CreateBatchDialog). The tint goes on the input itself,
 * not on the whole field, so the helper text under it keeps the paper's background.
 */
export const filledSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover' } } as const;

export const kgAdornment = (
  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', ml: 1 }}>
    KG
  </Typography>
);

/** Anchors of the form's sections. */
export type ExternalSectionId = 'origin' | 'troop' | 'weight' | 'destination' | 'notes';

export const sectionAnchor = (id: ExternalSectionId) => `entry-order-${id}`;

/** The counter that numbers the sections (1 Origen, 2 Tropa…), reset by the form body. */
export const SECTION_COUNTER = 'entry-order-step';

interface ExternalFormSectionProps {
  title: string;
  /** One line under the title: what the section decides, in the operator's words. */
  description?: string;
  /** Something to place at the right of the fields' column, such as a mode toggle. */
  action?: React.ReactNode;
  /** The section's anchor; a section without one is a sub-block of another (the transit batch). */
  id?: ExternalSectionId;
  children: React.ReactNode;
}

/**
 * A numbered section of the form: its number, title and a one-line description on the left; its
 * fields on the right, separated from the next section by a hairline. Narrow, they stack.
 * Without `id` it is a sub-block inside a section's fields: a small heading, no number.
 */
export const ExternalFormSection: React.FC<ExternalFormSectionProps> = ({ title, description, action, id, children }) => {
  if (!id) {
    return (
      <Box component="section">
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 1.25, minHeight: 28 }}>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.primary' }}>{title}</Typography>
          {action}
        </Stack>
        <Stack spacing={2}>{children}</Stack>
      </Box>
    );
  }

  return (
    <Box
      component="section"
      id={sectionAnchor(id)}
      sx={{
        counterIncrement: SECTION_COUNTER,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '220px minmax(0, 1fr)' },
        columnGap: 5,
        rowGap: 2,
        py: { xs: 3, md: 3.5 },
        scrollMarginTop: 24,
        '& + &': { borderTop: 1, borderColor: 'divider' }
      }}
    >
      <Box>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            aria-hidden
            sx={{
              width: 22,
              height: 22,
              flexShrink: 0,
              borderRadius: '50%',
              border: 1,
              borderColor: 'divider',
              display: 'grid',
              placeItems: 'center',
              fontSize: '0.7rem',
              fontWeight: 700,
              color: 'text.secondary',
              '&::before': { content: `counter(${SECTION_COUNTER})` }
            }}
          />
          <Typography component="h3" sx={{ fontSize: '0.95rem', fontWeight: 700, color: 'text.primary' }}>
            {title}
          </Typography>
        </Stack>
        {description && (
          <Typography variant="body2" sx={{ mt: 0.75, pl: { md: '34px' }, color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.45 }}>
            {description}
          </Typography>
        )}
      </Box>

      <Stack spacing={2.5} sx={{ minWidth: 0 }}>
        {action && <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: -1 }}>{action}</Box>}
        {children}
      </Stack>
    </Box>
  );
};
