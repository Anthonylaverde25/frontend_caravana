import { useTheme, alpha } from '@mui/material';

/**
 * Custom hook providing design tokens and cell metrics strictly matching
 * the canonical datatable pattern of /batches/external-assignment.
 */
export const useStartServiceTableStyles = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const headBg = theme.palette.background.default;
  const zebraBg = alpha(theme.palette.text.primary, 0.02);
  const headerBorder = theme.palette.divider;
  const bodyBorder = theme.palette.divider;
  const active = theme.palette.primary.main;
  const selectedRowBg = theme.palette.primary.soft;

  const headerCellStyle = {
    py: 1.2,
    px: 1.5,
    fontSize: 'support',
    fontWeight: 600,
    color: 'text.secondary',
    borderBottom: '1px solid',
    borderRight: '1px solid',
    borderColor: headerBorder,
    whiteSpace: 'nowrap' as const,
    bgcolor: headBg,
  };

  const groupCellStyle = {
    py: 0.9,
    px: 1.5,
    fontSize: 'min',
    fontWeight: 600,
    color: 'text.secondary',
    bgcolor: headBg,
    borderBottom: '1px solid',
    borderRight: '1px solid',
    borderColor: headerBorder,
  };

  const bodyCellStyle = {
    px: 1.5,
    py: 1.1,
    fontSize: 'data',
    borderRight: '1px solid',
    borderBottom: '1px solid',
    borderColor: bodyBorder,
  };

  return {
    theme,
    isDark,
    headBg,
    zebraBg,
    headerBorder,
    bodyBorder,
    active,
    selectedRowBg,
    headerCellStyle,
    groupCellStyle,
    bodyCellStyle,
    tintedGroupCellStyle: {
      ...groupCellStyle,
      bgcolor: alpha(theme.palette.primary.main, isDark ? 0.09 : 0.06),
      color: 'primary.main',
    },
    primaryText: {
      fontWeight: 600,
      fontSize: 'support',
      color: 'text.primary',
      lineHeight: 1.3,
    },
    captionText: {
      color: 'text.secondary',
      fontSize: 'min',
      display: 'block',
    },
  };
};
