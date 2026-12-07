/** Subtly visible at rest for discoverability; crisp full opacity on card hover, focus, or touch screens. */
export const askXimonRevealSx = {
	'& .ximon-ask': { opacity: 0.42, transition: 'opacity 0.15s ease, color 0.15s ease' },
	'&:hover .ximon-ask, &:focus-within .ximon-ask': { opacity: 1 },
	'@media (hover: none)': { '& .ximon-ask': { opacity: 1 } }
} as const;
