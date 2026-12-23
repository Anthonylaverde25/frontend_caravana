import { Fragment } from 'react';
import { Box, Typography } from '@mui/material';
import type { EnvironmentPart } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { isToScale, landColor, PROFILE_WIDTH, profileHeight, profilePaths, profileTop } from './environmentProfile';

/** The land from the side, high to low, and under it each kind with its hectares and share. */
export default function LandProfile({ parts }: { parts: EnvironmentPart[] }) {
	return (
		<>
			<Box
				component="svg"
				viewBox={`0 ${profileTop(parts)} ${PROFILE_WIDTH} ${profileHeight(parts)}`}
				preserveAspectRatio="none"
				aria-hidden
				sx={{ display: 'block', width: '100%', height: profileHeight(parts), mt: 0.5, borderRadius: '8px' }}
			>
				{profilePaths(parts).map(({ color, d }) => (
					<path
						key={d}
						d={d}
						fill={color}
					/>
				))}
			</Box>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'auto minmax(0, 1fr) auto 48px',
					alignItems: 'center',
					columnGap: 1.25,
					rowGap: 1,
					mt: 1.5,
					fontSize: '0.875rem',
					fontVariantNumeric: 'tabular-nums'
				}}
			>
				{parts.map((part) => (
					<Fragment key={part.label}>
						<Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: landColor(part) }} />
						<span>{part.label}</span>
						<Box
							component="span"
							sx={{ fontWeight: 500 }}
						>
							{part.area}
						</Box>
						<Box
							component="span"
							sx={{ textAlign: 'right', color: 'text.secondary' }}
						>
							{part.share}
						</Box>
					</Fragment>
				))}
			</Box>
			{!isToScale(parts) && (
				<Typography sx={{ mt: 1, fontSize: '0.8125rem', color: 'text.secondary' }}>
					Dibujo sin escala: faltan hectáreas.
				</Typography>
			)}
		</>
	);
}
