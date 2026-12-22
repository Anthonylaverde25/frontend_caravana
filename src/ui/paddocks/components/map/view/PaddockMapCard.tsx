import { useEffect, useState } from 'react';
import { Box, Button, Chip, IconButton, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, PADDOCK_KIND_LABEL } from '@/core/paddocks/domain/rules/paddockRules';
import PaddockDetailMovements from '../../occupancy/PaddockDetailMovements';
import SectionTabs from '../../shared/SectionTabs';
import PaddockMapCardSummary from './PaddockMapCardSummary';
import PaddockMapCardState from './PaddockMapCardState';

type CardTab = 'summary' | 'moves';

interface PaddockMapCardProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	drawnBy: string | null;
	canMove: boolean;
	/** Batches in no paddock today, that could be brought here. */
	looseCount: number;
	onRotate: () => void;
	onBring: () => void;
	onOpen: () => void;
	onClose: () => void;
}

/** The chosen paddock over the map: its state today, its movements and what can be done from here. */
export default function PaddockMapCard({
	paddock,
	occupancy,
	drawnBy,
	canMove,
	looseCount,
	onRotate,
	onBring,
	onOpen,
	onClose
}: PaddockMapCardProps) {
	const [tab, setTab] = useState<CardTab>('summary');

	useEffect(() => setTab('summary'), [paddock.id]);

	const canRotate = canMove && !!occupancy && occupancy.batches.length > 0;
	const canBring = canMove && !!occupancy && !occupancy.isOccupied && looseCount > 0;

	return (
		<Paper
			elevation={1}
			component="aside"
			aria-label={`Ficha de ${paddock.name}`}
			sx={{
				position: 'absolute',
				zIndex: 3,
				// Clear of the map's own buttons, on its right edge.
				right: 56,
				top: { xs: 'auto', sm: 12 },
				bottom: { xs: 12, sm: 'auto' },
				left: { xs: 12, sm: 'auto' },
				width: { sm: 340 },
				maxHeight: { xs: '62%', sm: 'calc(100% - 24px)' },
				display: 'flex',
				flexDirection: 'column',
				borderRadius: '8px'
			}}
		>
			<Box
				sx={{
					px: 2,
					pt: 2,
					display: 'flex',
					alignItems: 'flex-start',
					justifyContent: 'space-between',
					gap: 1
				}}
			>
				<Box sx={{ minWidth: 0 }}>
					<Typography
						component="h2"
						sx={{ fontSize: '1.1rem', fontWeight: 600, lineHeight: 1.3 }}
					>
						{paddock.name}
					</Typography>
					<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
						{[
							PADDOCK_KIND_LABEL[paddock.kind],
							paddock.code,
							formatHa(paddock.areaHa) ?? 'sin superficie declarada'
						]
							.filter(Boolean)
							.join(' · ')}
					</Typography>
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					aria-label="Cerrar ficha"
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box sx={{ px: 2, py: 1.25 }}>
				{occupancy ? (
					<PaddockMapCardState paddock={occupancy} />
				) : (
					<Chip
						size="small"
						variant="outlined"
						label="Archivado"
					/>
				)}
			</Box>

			<SectionTabs<CardTab>
				value={tab}
				label={`Ficha de ${paddock.name}`}
				inset={2}
				tabs={[
					{ key: 'summary', label: 'Resumen' },
					{ key: 'moves', label: 'Movimientos' }
				]}
				onChange={(next: CardTab) => setTab(next)}
			/>

			<Box sx={{ flex: '0 1 auto', minHeight: 0, overflowY: 'auto' }}>
				{tab === 'summary' ? (
					<PaddockMapCardSummary
						paddock={paddock}
						occupancy={occupancy}
						drawnBy={drawnBy}
					/>
				) : (
					<Box sx={{ pt: 1 }}>
						<PaddockDetailMovements paddockId={paddock.id} />
					</Box>
				)}
			</Box>

			{occupancy && (
				<Stack
					direction="row"
					spacing={1}
					sx={{
						px: 2,
						py: 1.5,
						borderTop: 1,
						borderColor: 'divider',
						'& > *': { flex: 1, textTransform: 'none', fontWeight: 600, borderRadius: '8px' }
					}}
				>
					{canRotate && (
						<Button
							variant="contained"
							color="primary"
							onClick={onRotate}
						>
							{occupancy.batches.length > 1 ? 'Rotar completo' : 'Rotar'}
						</Button>
					)}
					{canBring && (
						<Button
							variant="contained"
							color="primary"
							onClick={onBring}
						>
							Traer lotes
						</Button>
					)}
					<Button
						variant="outlined"
						color="inherit"
						onClick={onOpen}
					>
						Abrir potrero
					</Button>
				</Stack>
			)}
		</Paper>
	);
}
