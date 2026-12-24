import React, { ReactNode } from 'react';
import { Box, Stack } from '@mui/material';
import PageBreadcrumb, { BreadcrumbItem } from './PageBreadcrumb';
import PageTitle from './PageTitle';
import clsx from 'clsx';
import { useLocation } from 'react-router';
import useIsMenuScreen from './theme-layouts/layout4/hooks/useIsMenuScreen';

export type ViewHeaderProps = {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  showBreadcrumb?: boolean;
  backUrl?: string;
  showBackButton?: boolean;
  backTitle?: string;
  className?: string;
  /** The trail when the path alone does not tell it (a tab in the query). */
  breadcrumbs?: BreadcrumbItem[];
  subHeader?: ReactNode;
  /** What qualifies the title, beside it. */
  titleAddon?: ReactNode;
};

/**
 * ViewHeader Component
 * Standardized, clean minimalist header without encasing box borders.
 */
export function ViewHeader(props: ViewHeaderProps) {
  const {
    title,
    subtitle,
    actions,
    showBreadcrumb = true,
    backUrl,
    showBackButton,
    backTitle,
    className = '',
    breadcrumbs,
    subHeader,
    titleAddon,
  } = props;

  // On a phone the title, with its back button, already tells where one is. A page deeper than a
  // menu entry and without that button keeps the trail: it is its only way up.
  const isDeepPage = useLocation().pathname.split('/').filter(Boolean).length > 1;
  const isTrailNeeded = isDeepPage && !backUrl && !showBackButton;

  // A screen of the module menu needs no trail; a page inside one keeps it.
  const isMenuScreen = useIsMenuScreen();

  return (
    <Box
      component="header"
      className={clsx('flex flex-col w-full', className)}
      sx={{
        pt: { xs: 1.5, sm: 2.5 },
        pb: subHeader ? 0 : { xs: 1.5, sm: 2.5 },
        px: { xs: 2, sm: 3.5 },
      }}
    >
      {showBreadcrumb && !isMenuScreen && (
        <Box sx={{ mb: 1.25, display: { xs: isTrailNeeded ? 'block' : 'none', sm: 'block' } }}>
          <PageBreadcrumb items={breadcrumbs} />
        </Box>
      )}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1.5, sm: 2 }}
        useFlexGap
        // Actions that leave no room for the title (a tablet) go below it instead of crushing it.
        sx={{ flexWrap: { xs: 'nowrap', sm: 'wrap' } }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        className="w-full"
      >
        <Box sx={{ flex: { sm: '1 1 320px' }, minWidth: 0 }}>
          <PageTitle
            title={title}
            subtitle={subtitle}
            backUrl={backUrl}
            showBackButton={showBackButton}
            backTitle={backTitle}
            titleAddon={titleAddon}
          />
        </Box>

        {actions && (
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, sm: 1.5 },
            flexWrap: 'wrap',
            minWidth: 0,
            maxWidth: '100%',
            '& .MuiButton-root': { whiteSpace: 'nowrap' },
            // The buttons of a page usually come in their own row: it wraps too.
            '& > .MuiStack-root': { flexWrap: 'wrap', gap: 1, width: { xs: '100%', sm: 'auto' }, '& > *': { m: '0 !important' } }
          }}>
            {actions}
          </Box>
        )}
      </Stack>

      {subHeader && (
        <Box sx={{ mt: 1.5, width: '100%' }}>
          {subHeader}
        </Box>
      )}
    </Box>
  );
}

export default ViewHeader;
