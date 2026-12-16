/** The look shared by every button of the paddock's header. */
export const HEADER_BUTTON_SX = {
	height: 34,
	px: 1.5,
	fontSize: '0.8125rem',
	fontWeight: 600,
	textTransform: 'none',
	borderRadius: '6px',
	bgcolor: 'action.hover',
	color: 'text.primary',
	'&:hover': { bgcolor: 'action.selected' }
} as const;
