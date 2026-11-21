import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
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

/** The bordered card of the order's detail ("Tropa comprada", each DTE): the same frame here. */
export const cardSx = {
  border: 1,
  borderColor: 'divider',
  borderRadius: '8px',
  bgcolor: 'background.paper',
  p: 2
} as const;

/** The small uppercase title of the detail's sections ("DTE CARGADOS"). */
export const Kicker: React.FC<{ children: React.ReactNode; sx?: SxProps<Theme>; component?: React.ElementType }> = ({
  children,
  sx,
  component = 'h2'
}) => (
  <Typography
    component={component}
    sx={[
      { m: 0, fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'text.secondary' },
      ...(Array.isArray(sx) ? sx : [sx])
    ]}
  >
    {children}
  </Typography>
);

interface ExternalFormSectionProps {
  title: React.ReactNode;
  /** At the right of the title, such as the troop's total. */
  aside?: React.ReactNode;
  id?: ExternalSectionId;
  /** Inside the detail's bordered card (default); `false` for content that brings its own cards. */
  card?: boolean;
  /** Stretches the card to the row's height, for two sections side by side. */
  fill?: boolean;
  children: React.ReactNode;
}

/**
 * A section of the form the way the order's detail shows it: a small uppercase title and, under it,
 * its fields in a bordered card. What is typed here sits where the saved order will show it.
 */
export const ExternalFormSection: React.FC<ExternalFormSectionProps> = ({ title, aside, id, card = true, fill = false, children }) => (
  <Box
    component="section"
    id={id ? sectionAnchor(id) : undefined}
    sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, scrollMarginTop: 24, minWidth: 0 }}
  >
    <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={2}>
      <Kicker>{title}</Kicker>
      {aside}
    </Stack>
    {card ? (
      <Stack spacing={2} sx={{ ...cardSx, ...(fill ? { flex: 1 } : {}) }}>
        {children}
      </Stack>
    ) : (
      <Stack spacing={1.5}>{children}</Stack>
    )}
  </Box>
);
