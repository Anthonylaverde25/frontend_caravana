import { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import WaterMark from '../waterlogging/WaterMark';
import { formatDate, formatHa, PADDOCK_KIND_LABEL, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';

interface PaddockDetailHeaderProps {
	paddock: PaddockOccupancy;
	/** The paddock's buttons (PaddockHeaderActions). */
	actions: ReactNode;
}

/** Header of the selected paddock panel: name, occupancy state, context line, and paddock-level actions. */
export default function PaddockDetailHeader({ paddock, actions }: PaddockDetailHeaderProps) {
	const area = formatHa(paddock.areaHa);

	const subtitleParts = paddock.isOccupied
		? [
				PADDOCK_KIND_LABEL[paddock.kind],
				paddock.code,
				area,
				paddock.occupiedSince ? `ocupado desde el ${formatDate(paddock.occupiedSince)}` : null,
				`${paddock.batches.length} ${paddock.batches.length === 1 ? 'lote' : 'lotes'}`
			]
		: [
				PADDOCK_KIND_LABEL[paddock.kind],
				paddock.code,
				area,
				paddock.daysResting !== null
					? paddock.daysResting === 0 ? 'descansa desde hoy' : `descansa hace ${sinceLabel(paddock.daysResting)}`
					: 'sin uso registrado'
			];

	return (
		<Box
			sx={{
				px: 3,
				pt: paddock.service ? 2.5 : 2,
				pb: 2,
				borderBottom: 1,
				borderColor: 'divider',
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				justifyContent: 'space-between',
				gap: 2
			}}
		>
			<Box sx={{ minWidth: 0, flex: '1 1 220px' }}>
				<Stack
					direction="row"
					alignItems="center"
					flexWrap="wrap"
					spacing={1.25}
					useFlexGap
				>
					<Typography
						component="h2"
						sx={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.2 }}
					>
						{paddock.name}
					</Typography>
					<Box
						sx={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: 0.65,
							pl: 1.25,
							borderLeft: 1,
							borderColor: 'divider'
						}}
					>
						<Box
							sx={{
								width: 7,
								height: 7,
								borderRadius: '50%',
								bgcolor: paddock.isOccupied ? 'success.main' : 'text.disabled',
								flexShrink: 0
							}}
						/>
						<Typography
							component="span"
							sx={{
								fontSize: '0.8rem',
								fontWeight: 600,
								color: paddock.isOccupied ? 'text.primary' : 'text.secondary',
								lineHeight: 1
							}}
						>
							{paddock.isOccupied ? 'Ocupado' : 'Libre'}
						</Typography>
					</Box>
					<WaterMark paddock={paddock} />
				</Stack>
				<Typography sx={{ mt: 0.5, fontSize: '0.82rem', color: 'text.secondary' }}>
					{subtitleParts.filter(Boolean).join(' · ') || '—'}
				</Typography>
			</Box>

			{actions}
		</Box>
	);
}
