import { Fragment, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { environmentBreakdown, type EnvironmentPart } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { useCan } from '@/features/access/useCan';
import PaddockEnvironmentsDialog from '../../environment/PaddockEnvironmentsDialog';
import { isToScale, landColor, PROFILE_WIDTH, profileHeight, profilePaths, profileTop } from './environmentProfile';
import MapPanelAction from './MapPanelAction';

/** The land from the side, high to low, and under it each kind with its hectares and share. */
function Profile({ parts }: { parts: EnvironmentPart[] }) {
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

/** «Ambiente» in the paddock's sheet: its kinds of land drawn as a profile, with the way to declare them. */
export default function PaddockMapEnvironment({ paddock }: { paddock: PaddockOccupancy }) {
	const canWrite = useCan()(Permission.HERD_BATCHES_WRITE);
	const [editing, setEditing] = useState(false);
	const parts = environmentBreakdown(paddock);
	const declared = parts.length > 0;

	return (
		<Box sx={{ pb: 1.5 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
				<Typography
					component="h3"
					sx={{ fontSize: '0.875rem', fontWeight: 600 }}
				>
					Ambiente
				</Typography>
				{declared && canWrite && (
					<MapPanelAction
						label="Editar ambiente"
						onClick={() => setEditing(true)}
					/>
				)}
			</Box>
			{declared ? (
				<Profile parts={parts} />
			) : (
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: 2,
						p: 2,
						borderRadius: '12px',
						border: '1px dashed',
						borderColor: 'divider'
					}}
				>
					<Typography sx={{ flex: 1, fontSize: '0.875rem', color: 'text.secondary' }}>
						¿Es loma, media loma o bajo? Todavía no está cargado.
					</Typography>
					{canWrite && (
						<Button
							variant="outlined"
							color="inherit"
							onClick={() => setEditing(true)}
							sx={{
								minHeight: 44,
								flexShrink: 0,
								borderRadius: '8px',
								borderColor: 'divider',
								fontWeight: 500,
								textTransform: 'none'
							}}
						>
							Cargar
						</Button>
					)}
				</Box>
			)}
			{editing && (
				<PaddockEnvironmentsDialog
					paddock={paddock}
					onClose={() => setEditing(false)}
				/>
			)}
		</Box>
	);
}
