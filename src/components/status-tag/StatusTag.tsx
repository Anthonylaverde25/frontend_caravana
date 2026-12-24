import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import type { StatusTone } from '@/configs/theme/statusTones';

interface StatusTagProps {
  tone: StatusTone;
  /** The name of the status: the tone never goes alone. */
  children: ReactNode;
  /** After the text: the chevron of a status that opens a menu. */
  endIcon?: ReactNode;
}

/** The dot of a tone, for a status told in plain text beside it. */
export function StatusDot({ tone }: { tone: StatusTone }) {
  return <Box component="span" aria-hidden sx={{ width: 8, height: 8, flexShrink: 0, borderRadius: '50%', bgcolor: `tone.${tone}.main` }} />;
}

/** The status of a record. Each module maps its statuses to a tone; the colours live in the theme. */
export default function StatusTag({ tone, children, endIcon }: StatusTagProps) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        minHeight: 24,
        px: 1,
        borderRadius: '6px',
        bgcolor: `tone.${tone}.soft`,
        color: `tone.${tone}.main`,
        fontSize: 'support',
        fontWeight: 600,
        lineHeight: 1.3,
        whiteSpace: 'nowrap'
      }}
    >
      <StatusDot tone={tone} />
      {children}
      {endIcon}
    </Box>
  );
}
