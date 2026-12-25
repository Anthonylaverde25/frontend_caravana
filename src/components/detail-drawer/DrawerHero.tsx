import type { ReactNode } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { StatusTone } from '@/configs/theme/statusTones';

/** The state of the record, or the colour of the app for one that has none. */
export type DrawerTone = StatusTone | 'primary';

export interface DrawerFigure {
	label: string;
	value: string;
	unit?: string;
}

/** A record told at a glance: one large figure, what it means and the tone of the whole header. */
export interface DrawerReading {
	tone: DrawerTone;
	figure: string;
	caption?: string;
	note?: string;
	/** How far it is, from 0 to 1; absent when there is nothing to measure against. */
	ratio?: number;
	lines?: { icon: string; text: string }[];
	figures?: DrawerFigure[];
}

interface DrawerHeroProps {
	/** Initials or an icon. */
	mark: ReactNode;
	title: string;
	subtitle: string;
	reading: DrawerReading;
	onClose: () => void;
}

const toneOf = (theme: Theme, tone: DrawerTone) =>
	tone === 'primary' ? theme.palette.primary : theme.palette.tone[tone];

/** Top of the sheet, tinted with the tone of the record: who it is, how it is and its main figures. */
export default function DrawerHero({ mark, title, subtitle, reading, onClose }: DrawerHeroProps) {
	const { tone, figure, caption, note, ratio, lines = [], figures = [] } = reading;
	const color = tone === 'primary' ? 'primary.main' : `tone.${tone}.main`;
	const tint = (opacity: number) => (theme: Theme) => alpha(toneOf(theme, tone).main, opacity);

	return (
		<Box
			component="header"
			sx={{
				display: 'flex',
				flexDirection: 'column',
				gap: 2,
				px: 3,
				py: 2.5,
				bgcolor: tone === 'primary' ? 'primary.soft' : `tone.${tone}.soft`
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
				<Box
					aria-hidden
					sx={{
						display: 'grid',
						placeItems: 'center',
						width: 56,
						height: 56,
						flexShrink: 0,
						borderRadius: '14px',
						bgcolor: tint(0.16),
						color,
						fontSize: 'title',
						fontWeight: 600
					}}
				>
					{mark}
				</Box>
				<Box sx={{ flex: 1, minWidth: 0 }}>
					<Typography
						component="h2"
						sx={{ fontSize: 'title', fontWeight: 600, lineHeight: 1.3, overflowWrap: 'anywhere' }}
					>
						{title}
					</Typography>
					<Typography sx={{ fontSize: 'data', color: 'text.secondary' }}>{subtitle}</Typography>
				</Box>
				<IconButton
					onClick={onClose}
					aria-label="Cerrar ficha"
					sx={{ alignSelf: 'flex-start', mt: -1, mr: -1.5, width: 44, height: 44 }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
			<Box>
				<Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 1 }}>
					<Typography
						sx={{
							fontSize: 'figure',
							fontWeight: 600,
							lineHeight: 1.25,
							fontVariantNumeric: 'tabular-nums'
						}}
					>
						{figure}
					</Typography>
					<Typography sx={{ flex: 1, fontSize: 'data' }}>{caption}</Typography>
					{note && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{note}</Typography>}
				</Box>
				{ratio !== undefined && (
					<Box sx={{ mt: 1, height: 6, borderRadius: '3px', bgcolor: tint(0.2), overflow: 'hidden' }}>
						<Box
							sx={{
								height: 6,
								borderRadius: '3px',
								width: `${Math.min(100, Math.max(0, ratio * 100))}%`,
								bgcolor: color
							}}
						/>
					</Box>
				)}
				{lines.map(({ icon, text }) => (
					<Box
						key={text}
						sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}
					>
						<FuseSvgIcon
							size={16}
							sx={{ color }}
						>
							{icon}
						</FuseSvgIcon>
						<Typography sx={{ fontSize: 'data' }}>{text}</Typography>
					</Box>
				))}
			</Box>
			{figures.length > 0 && <HeroFigures figures={figures} />}
		</Box>
	);
}

function HeroFigures({ figures }: { figures: DrawerFigure[] }) {
	return (
		<Box
			component="dl"
			sx={{
				display: 'flex',
				gap: 2,
				m: 0,
				px: 2,
				py: 1.5,
				borderRadius: '12px',
				bgcolor: 'background.paper',
				boxShadow: 1
			}}
		>
			{figures.map(({ label, value, unit }, index) => (
				<Box
					key={label}
					sx={{
						flexGrow: 1,
						minWidth: 0,
						...(index > 0 && { pl: 2, borderLeft: 1, borderColor: 'divider' })
					}}
				>
					<Typography
						component="dt"
						sx={{ fontSize: 'support', color: 'text.secondary' }}
					>
						{label}
					</Typography>
					<Typography
						component="dd"
						sx={{ m: 0, fontSize: 'section', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
					>
						{value}{' '}
						{unit && (
							<Box
								component="span"
								sx={{ fontSize: 'support', fontWeight: 400, color: 'text.secondary' }}
							>
								{unit}
							</Box>
						)}
					</Typography>
				</Box>
			))}
		</Box>
	);
}
