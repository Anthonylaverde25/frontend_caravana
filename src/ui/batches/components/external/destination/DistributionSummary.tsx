import React from 'react';
import { Box, Stack, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { DistributionSummaryEntry } from './lineSplit';

interface DistributionSummaryProps {
  entries: DistributionSummaryEntry[];
  nameOf: (batchId: number) => string;
  /** What the groups without a batch are called: "Asignar después" (they go to the transit batch). */
  transitLabel?: string;
  /** "cards" frames each destination batch as a soft card (used in the distribution drawer). */
  variant?: 'plain' | 'cards';
}

const sumOf = (items: DistributionSummaryEntry['items']): number | null =>
  items.every((i) => i.head != null) ? items.reduce((sum, i) => sum + (i.head as number), 0) : null;

/**
 * "Así queda": each batch with what it receives, read the other way from the lines — what the
 * operator checks before applying. The groups without a batch close the list, muted.
 */
export const DistributionSummary: React.FC<DistributionSummaryProps> = ({
  entries,
  nameOf,
  transitLabel = 'Asignar después',
  variant = 'plain'
}) => {
  const isCards = variant === 'cards';

  return (
    <Box>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'text.secondary', mb: isCards ? 1.5 : 1 }}>
        Así queda
      </Typography>
      <Stack spacing={isCards ? 1.25 : 1.5}>
        {entries.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Todavía no hay categorías.
          </Typography>
        )}
        {entries.map((entry) => {
          const isTransit = entry.batchId == null;
          const total = sumOf(entry.items);

          return (
            <Box
              key={entry.batchId ?? 'transit'}
              sx={
                isCards
                  ? {
                      p: 1.5,
                      borderRadius: '8px',
                      border: 1,
                      borderStyle: isTransit ? 'dashed' : 'solid',
                      borderColor: (theme) =>
                        isTransit ? alpha(theme.palette.text.primary, 0.12) : alpha(theme.palette.primary.main, 0.2),
                      bgcolor: isTransit ? 'transparent' : 'background.paper'
                    }
                  : undefined
              }
            >
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
                <FuseSvgIcon size={15} sx={{ color: isTransit ? 'text.disabled' : 'primary.main', flexShrink: 0 }}>
                  {isTransit ? 'heroicons-outline:arrows-right-left' : 'heroicons-outline:rectangle-stack'}
                </FuseSvgIcon>
                <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.85rem', flex: 1, minWidth: 0, color: isTransit ? 'text.secondary' : 'text.primary' }}>
                  {isTransit ? transitLabel : nameOf(entry.batchId as number)}
                </Typography>
                {total != null && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      color: isTransit ? 'text.secondary' : 'primary.main',
                      flexShrink: 0
                    }}
                  >
                    {total} cab.
                  </Typography>
                )}
              </Stack>
              <Stack spacing={0.35} sx={{ mt: 0.75, pl: 2.75 }}>
                {entry.items.map((item) => (
                  <Stack key={item.label} direction="row" spacing={1} justifyContent="space-between" alignItems="baseline">
                    <Typography variant="caption" color="text.secondary" noWrap title={item.label} sx={{ minWidth: 0 }}>
                      {item.label}
                    </Typography>
                    {item.head != null && (
                      <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                        {item.head}
                      </Typography>
                    )}
                  </Stack>
                ))}
              </Stack>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
};

export default DistributionSummary;
