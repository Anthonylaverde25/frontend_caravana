import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { Box, Typography } from '@mui/material';

const labelSx = { m: 0, fontSize: 'min', fontWeight: 600, color: 'text.secondary' } as const;

/** A section of the drawer: small uppercase title and what it holds (lienzo: .drw-s). */
export const DrawerBlock = ({ title, children }: { title?: string; children: ReactNode }) => (
	<Box component="section" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderBottomColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
		{title && <Typography component="h3" sx={labelSx}>{title}</Typography>}
		{children}
	</Box>
);

/** The grey band at the top of a tab: its headline amount, big, and its breakdown (lienzo: .drw-total). */
export const DrawerTotal = ({ label, value, tone, children }: { label: string; value: string; tone?: string; children?: ReactNode }) => (
	<Box sx={{ px: 2.5, py: 2, bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
		<Typography sx={{ ...labelSx, fontSize: 'min', letterSpacing: '0.04em', color: 'text.secondary' }}>{label}</Typography>
		<Typography sx={{ fontSize: 'figure', fontWeight: 600, whiteSpace: 'nowrap', color: tone }}>{value}</Typography>
		{children && <Box sx={{ mt: 0.75 }}>{children}</Box>}
	</Box>
);

/** Label on the left, value on the right (lienzo: dl.pr). */
export const Facts = ({ rows }: { rows: { term: string; value: ReactNode; strong?: boolean }[] }) => (
	<Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'max-content minmax(0, 1fr)', columnGap: 2, rowGap: '9px', fontSize: 'support', lineHeight: 1.35 }}>
		{rows.map((r, i) => (
			<Box key={`${r.term}-${i}`} sx={{ display: 'contents' }}>
				<Typography component="dt" sx={{ fontSize: 'inherit', color: 'text.secondary', whiteSpace: 'nowrap' }}>{r.term}</Typography>
				<Typography component="dd" sx={{ m: 0, fontSize: 'inherit', textAlign: 'right', fontWeight: r.strong ? 600 : 400, minWidth: 0 }}>{r.value}</Typography>
			</Box>
		))}
	</Box>
);

/** A linked document as a small card: its label, and a caption and amount below (lienzo: a.lnk). */
export const LinkCard = ({ to, title, caption, amount }: { to: string; title: ReactNode; caption?: string; amount?: string }) => (
	<Box component={RouterLink} to={to} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, px: 1.5, py: 1.25, border: 1, borderColor: 'divider', borderRadius: '6px', textDecoration: 'none', color: 'text.primary', '&:hover': { bgcolor: 'action.hover' } }}>
		<Typography sx={{ fontSize: 'support', fontWeight: 600, color: 'primary.main' }}>{title}</Typography>
		{(caption || amount) && (
			<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, fontSize: 'min', color: 'text.secondary' }}>
				<span>{caption}</span>
				{amount && <Box component="span" sx={{ fontSize: 'support', fontWeight: 600, color: 'text.primary' }}>{amount}</Box>}
			</Box>
		)}
	</Box>
);
