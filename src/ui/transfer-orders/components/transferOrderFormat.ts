import { alpha, useTheme } from '@mui/material';

/**
 * Cell metrics of the canonical datatable (/batches/external-assignment): grouped header row
 * over the column row, quiet headers, two-line body cells.
 */
export const useTransferOrderTableStyles = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const headBg = theme.palette.background.default;
  const border = theme.palette.divider;

  return {
    isDark,
    headerCell: {
      py: 1.5,
      px: 1.5,
      fontSize: 'support',
      fontWeight: 500,
      color: theme.palette.text.secondary,
      borderBottom: '1px solid',
      borderRight: '1px solid',
      borderColor: border,
      whiteSpace: 'nowrap' as const,
      bgcolor: headBg
    },
    groupCell: {
      py: 1,
      fontSize: 'support',
      fontWeight: 500,
      color: theme.palette.text.secondary,
      bgcolor: headBg,
      borderBottom: '1px solid',
      borderRight: '1px solid',
      borderColor: border
    },
    bodyCell: {
      px: 1.5,
      py: 1.2,
      fontSize: 'data',
      borderRight: '1px solid',
      borderBottom: '1px solid',
      borderColor: theme.palette.divider
    },
    /** First line of a two-line cell. */
    primaryText: { fontWeight: 600, fontSize: 'data', color: 'text.primary', lineHeight: 1.3 },
    /** Second line of a two-line cell. */
    captionText: { color: 'text.secondary', fontSize: 'min', display: 'block' },
    headBg,
    zebraBg: alpha(theme.palette.text.primary, 0.02),
    border
  };
};

export const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—';

  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (match) return `${match[3]}/${match[2]}/${match[1]}`;

  return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const formatDateTime = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
