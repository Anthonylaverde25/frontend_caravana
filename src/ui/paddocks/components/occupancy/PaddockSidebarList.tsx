import { useMemo, useState } from 'react';
import {
	Box,
	Chip,
	IconButton,
	InputAdornment,
	Stack,
	TextField,
	ToggleButton,
	ToggleButtonGroup,
	Tooltip,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { OccupancyOverview, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockOccupancyCard from './PaddockOccupancyCard';

type StatusFilter = 'all' | 'occupied' | 'free';

interface PaddockSidebarListProps {
	paddocks: PaddockOccupancy[];
	withoutPaddock: OccupancyOverview['withoutPaddock'];
	selectedId: number | null;
	canMove: boolean;
	onSelectPaddock: (paddockId: number) => void;
	onAssignLooseBatch: (batch: { id: number; name: string }) => void;
	onCollapse?: () => void;
}

const fold = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();

function matchesQuery(paddock: PaddockOccupancy, query: string): boolean {
	const needle = fold(query.trim());
	if (!needle) return true;

	if (fold(paddock.name).includes(needle)) return true;
	if (paddock.code && fold(paddock.code).includes(needle)) return true;
	return paddock.batches.some((b) => fold(b.name).includes(needle));
}

/**
 * Left sidebar rail organizing paddock cards with search, status filters, and unassigned batches.
 */
export default function PaddockSidebarList({
	paddocks,
	withoutPaddock,
	selectedId,
	canMove,
	onSelectPaddock,
	onAssignLooseBatch,
	onCollapse
}: PaddockSidebarListProps) {
	const [query, setQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

	const counts = useMemo(() => {
		const occupied = paddocks.filter((p) => p.isOccupied).length;
		return { all: paddocks.length, occupied, free: paddocks.length - occupied };
	}, [paddocks]);

	const visiblePaddocks = useMemo(() => {
		return paddocks.filter((p) => {
			if (statusFilter === 'occupied' && !p.isOccupied) return false;
			if (statusFilter === 'free' && p.isOccupied) return false;
			return matchesQuery(p, query);
		});
	}, [paddocks, statusFilter, query]);

	const visibleLoose = useMemo(() => {
		const needle = fold(query.trim());
		if (!needle) return withoutPaddock;
		return withoutPaddock.filter((b) => fold(b.name).includes(needle));
	}, [withoutPaddock, query]);

	return (
		<Box
			component="aside"
			aria-label="Selector de potreros"
			sx={(theme) => ({
				display: 'flex',
				flexDirection: 'column',
				height: '100%',
				minHeight: 0,
				bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#F1F5F9'
			})}
		>
			<Box sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
				<Stack
					direction="row"
					spacing={0.75}
					alignItems="center"
				>
					<TextField
						size="small"
						fullWidth
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Buscar potrero o lote..."
						slotProps={{
							input: {
								startAdornment: (
									<InputAdornment position="start">
										<FuseSvgIcon size={16}>heroicons-outline:magnifying-glass</FuseSvgIcon>
									</InputAdornment>
								),
								endAdornment: query ? (
									<InputAdornment position="end">
										<IconButton
											size="small"
											aria-label="Limpiar búsqueda"
											onClick={() => setQuery('')}
											edge="end"
										>
											<FuseSvgIcon size={14}>heroicons-outline:x-mark</FuseSvgIcon>
										</IconButton>
									</InputAdornment>
								) : null
							}
						}}
						sx={{ bgcolor: 'background.paper' }}
					/>
					{onCollapse && (
						<Tooltip title="Contraer lista de potreros">
							<IconButton
								size="small"
								aria-label="Contraer lista de potreros"
								onClick={onCollapse}
								sx={{
									width: 34,
									height: 34,
									borderRadius: '6px',
									color: 'text.secondary',
									bgcolor: 'action.hover',
									flexShrink: 0,
									'&:hover': { bgcolor: 'action.selected', color: 'text.primary' }
								}}
							>
								<FuseSvgIcon size={16}>heroicons-outline:chevron-double-left</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					)}
				</Stack>

				<ToggleButtonGroup
					exclusive
					fullWidth
					size="small"
					value={statusFilter}
					onChange={(_, next: StatusFilter | null) => {
						if (next) setStatusFilter(next);
					}}
					sx={{
						mt: 1,
						p: 0.35,
						borderRadius: '7px',
						bgcolor: 'action.hover',
						'& .MuiToggleButton-root': {
							py: 0.45,
							px: 1,
							border: 'none',
							borderRadius: '5px !important',
							fontSize: '0.72rem',
							fontWeight: 600,
							textTransform: 'none',
							color: 'text.secondary',
							'&.Mui-selected': {
								bgcolor: 'background.paper',
								color: 'text.primary',
								boxShadow: '0 1px 2px rgba(16, 24, 40, 0.08)',
								'&:hover': { bgcolor: 'background.paper' }
							}
						}
					}}
				>
					<ToggleButton value="all">{`Todos (${counts.all})`}</ToggleButton>
					<ToggleButton value="occupied">{`Ocupados (${counts.occupied})`}</ToggleButton>
					<ToggleButton value="free">{`Libres (${counts.free})`}</ToggleButton>
				</ToggleButtonGroup>
			</Box>

			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1.5 }}>
				{visiblePaddocks.length === 0 ? (
					<Typography sx={{ py: 3, px: 1, textAlign: 'center', fontSize: '0.8rem', color: 'text.secondary' }}>
						Ningún potrero coincide con el filtro actual.
					</Typography>
				) : (
					<Stack spacing={1}>
						{visiblePaddocks.map((p) => (
							<PaddockOccupancyCard
								key={p.id}
								paddock={p}
								selected={p.id === selectedId}
								onSelect={onSelectPaddock}
							/>
						))}
					</Stack>
				)}

				{visibleLoose.length > 0 && (
					<Box sx={{ mt: 2.5, pt: 1.75, borderTop: 1, borderColor: 'divider' }}>
						<Typography
							sx={{
								fontSize: '0.72rem',
								fontWeight: 700,
								color: 'text.secondary',
								textTransform: 'uppercase',
								letterSpacing: '0.04em',
								mb: 1
							}}
						>
							{`Sin potrero (${visibleLoose.length})`}
						</Typography>
						<Stack
							direction="row"
							spacing={0.75}
							flexWrap="wrap"
							useFlexGap
						>
							{visibleLoose.map((b) => (
								<Chip
									key={b.id}
									size="small"
									variant="outlined"
									label={`${b.name} · ${b.heads} cab.`}
									onClick={canMove ? () => onAssignLooseBatch({ id: b.id, name: b.name }) : undefined}
									sx={{ bgcolor: 'background.paper', fontSize: '0.74rem' }}
								/>
							))}
						</Stack>
					</Box>
				)}
			</Box>
		</Box>
	);
}
