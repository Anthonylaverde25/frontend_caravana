/** Secondary actions of the edit panel: text buttons in the app's primary color. */
export const secondaryButtonSx = {
	fontWeight: 600,
	color: 'primary.main',
	textTransform: 'none',
	justifyContent: 'flex-start'
} as const;

/** The panel's main action, as in the app's dialogs. */
export const primaryButtonSx = {
	bgcolor: 'primary.main',
	color: 'primary.contrastText',
	px: 3,
	fontWeight: 600,
	borderRadius: '6px',
	textTransform: 'none',
	boxShadow: 'none',
	'&:hover': { bgcolor: 'primary.dark' }
} as const;

/** Footer of each step: cancel on the left, the step's action on the right. */
export const footerSx = {
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	pt: 1.5,
	borderTop: 1,
	borderColor: 'divider'
} as const;
