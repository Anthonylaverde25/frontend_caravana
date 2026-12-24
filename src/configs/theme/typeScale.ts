/**
 * The six sizes of the app. A screen picks a level, never a loose size: `sx={{ fontSize: 'support' }}`.
 * On a phone the inputs stay at 16px (responsive.css): iOS zooms the page otherwise.
 */
export const TYPE_SCALE = {
	/** The number the user came to look at (24px). */
	figure: '1.5rem',
	/** One per screen (20px). */
	title: '1.25rem',
	/** Dialogs, panels and blocks (16px). */
	section: '1rem',
	/** Cells, buttons, tabs and inputs (14px). */
	data: '0.875rem',
	/** Column headers, labels and descriptions (13px). */
	support: '0.8125rem',
	/** Detail under a value and counters (12px). */
	min: '0.75rem'
} as const;

/** The scale as MUI variants: `h4` a figure, `h5` a title, `h6` a section, `body2` a value. */
export const appTypography = {
	// The levels by name, for `sx`.
	...TYPE_SCALE,
	htmlFontSize: 16,
	fontSize: 14,
	h4: { fontSize: TYPE_SCALE.figure, fontWeight: 600, lineHeight: 1.2, letterSpacing: 0 },
	h5: { fontSize: TYPE_SCALE.title, fontWeight: 600, lineHeight: 1.3, letterSpacing: 0 },
	h6: { fontSize: TYPE_SCALE.section, fontWeight: 600, lineHeight: 1.4, letterSpacing: 0 },
	subtitle1: { fontSize: TYPE_SCALE.section },
	subtitle2: { fontSize: TYPE_SCALE.data },
	body1: { fontSize: TYPE_SCALE.data },
	body2: { fontSize: TYPE_SCALE.data },
	button: { fontSize: TYPE_SCALE.data },
	caption: { fontSize: TYPE_SCALE.min, letterSpacing: 0 },
	/** The title of a block inside a panel: no sustained capitals, they read slower. */
	overline: {
		fontSize: TYPE_SCALE.support,
		fontWeight: 600,
		lineHeight: 1.6,
		letterSpacing: 0,
		textTransform: 'none' as const
	}
};
