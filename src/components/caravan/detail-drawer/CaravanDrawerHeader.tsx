import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { DatasheetExportFormat } from '@/core/caravans/domain/entities/CaravanDatasheet';
import { statusChips, type ChipTone } from './caravanDrawerModel';
import CaravanDrawerActions from './CaravanDrawerActions';
import CaravanDrawerTabs, { type CaravanDrawerTab } from './CaravanDrawerTabs';
import CaravanExportMenu from './CaravanExportMenu';

export type { CaravanDrawerTab } from './CaravanDrawerTabs';

export interface CaravanDrawerActions {
	onWeigh?: () => void;
	onMove?: () => void;
	onEdit?: () => void;
	onRegisterDeath?: () => void;
	onSell?: () => void;
}

interface CaravanDrawerHeaderProps extends CaravanDrawerActions {
	displayId: string;
	caravan: Caravan | null | undefined;
	tab: CaravanDrawerTab;
	onTabChange: (tab: CaravanDrawerTab) => void;
	onClose: () => void;
	onExport?: (format: DatasheetExportFormat) => void;
	isExporting?: boolean;
	exportingFormat?: DatasheetExportFormat | null;
}

const toneSx = (tone: ChipTone) => (theme: Theme) => {
	const color =
		tone === 'success'
			? theme.palette.success.main
			: tone === 'warning'
				? theme.palette.warning.main
				: tone === 'error'
					? theme.palette.error.main
					: theme.palette.text.secondary;
	const text =
		tone === 'success'
			? theme.palette.success.dark
			: tone === 'warning'
				? theme.palette.warning.dark
				: tone === 'error'
					? theme.palette.error.dark
					: theme.palette.text.secondary;

	return { height: 24, fontSize: '0.75rem', fontWeight: 600, color: text, bgcolor: alpha(color, 0.1) };
};

const separator = (
	<Typography
		component="span"
		aria-hidden="true"
		sx={{ color: 'divider', fontWeight: 700, fontSize: '0.75rem' }}
	>
		|
	</Typography>
);

/** Identity of the caravan (same pattern as the batch header), its states, actions and tabs. */
export function CaravanDrawerHeader({
	displayId,
	caravan,
	tab,
	onTabChange,
	onClose,
	onMove: onMoveAlive,
	onEdit: onEditAlive,
	onWeigh: onWeighAlive,
	onRegisterDeath,
	onSell: onSellAlive,
	onExport,
	isExporting = false,
	exportingFormat = null
}: CaravanDrawerHeaderProps) {
	const chips = caravan ? statusChips(caravan) : [];
	// A dead or sold animal is not weighed, moved, edited or sold.
	const alive = !caravan?.isDead() && !caravan?.hasLeft();
	const onWeigh = alive ? onWeighAlive : undefined;
	const onMove = alive ? onMoveAlive : undefined;
	const onEdit = alive ? onEditAlive : undefined;
	const onDeath = alive ? onRegisterDeath : undefined;
	const onSell = alive ? onSellAlive : undefined;
	const hasActions = !!caravan && (onWeigh || onMove || onEdit || onDeath || onSell);

	return (
		<Box sx={{ px: 2.5, pt: 2.5, borderBottom: 1, borderColor: 'divider' }}>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="flex-start"
				spacing={1.5}
			>
				<Box sx={{ minWidth: 0 }}>
					<Typography
						variant="caption"
						sx={{ color: 'text.secondary' }}
					>
						Caravana
					</Typography>
					<Typography
						component="h2"
						sx={{ fontFamily: 'monospace', fontSize: '1.6rem', fontWeight: 600, lineHeight: 1.15 }}
					>
						{displayId}
					</Typography>
					{caravan && (
						<Stack
							direction="row"
							spacing={1}
							alignItems="center"
							flexWrap="wrap"
							useFlexGap
							sx={{ mt: 0.5, fontSize: '0.75rem' }}
						>
							<Typography
								component="span"
								sx={{ fontSize: 'inherit', fontWeight: 600, color: 'text.secondary' }}
							>
								{caravan.sex === 'M' ? 'Macho' : 'Hembra'}
							</Typography>
							{separator}
							<Typography
								component="span"
								sx={{
									fontSize: 'inherit',
									fontWeight: 700,
									color: 'primary.main',
									textTransform: 'uppercase',
									letterSpacing: '0.04em'
								}}
							>
								{caravan.category_name || caravan.category || 'Sin categoría'}
							</Typography>
							{separator}
							<Typography
								component="span"
								sx={{ fontSize: 'inherit', fontWeight: 600, color: 'text.secondary' }}
							>
								{caravan.batch_name || 'Sin lote'}
							</Typography>
						</Stack>
					)}
				</Box>
				<Stack
					direction="row"
					spacing={0.75}
					alignItems="center"
					sx={{ flexShrink: 0 }}
				>
					{caravan && onExport && (
						<CaravanExportMenu
							isExporting={isExporting}
							exportingFormat={exportingFormat}
							onExport={onExport}
						/>
					)}
					<IconButton
						aria-label="Cerrar"
						onClick={onClose}
						sx={{ color: 'primary.main' }}
					>
						<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
					</IconButton>
				</Stack>
			</Stack>

			{chips.length > 0 && (
				<Stack
					direction="row"
					spacing={0.75}
					flexWrap="wrap"
					useFlexGap
					sx={{ mt: 1.75 }}
				>
					{chips.map((chip) => (
						<Chip
							key={chip.label}
							label={chip.label}
							size="small"
							sx={toneSx(chip.tone)}
						/>
					))}
				</Stack>
			)}

			{hasActions && (
				<CaravanDrawerActions
					onWeigh={onWeigh}
					onMove={onMove}
					onEdit={onEdit}
					onSell={onSell}
					onRegisterDeath={onDeath}
				/>
			)}

			<CaravanDrawerTabs
				value={tab}
				disabled={!caravan}
				onChange={onTabChange}
			/>
		</Box>
	);
}

export default CaravanDrawerHeader;
