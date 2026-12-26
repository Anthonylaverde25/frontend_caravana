import { Box, Chip, Stack, Table, TableBody, TableHead, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import type { ExternalLot } from '@/core/batches/domain/rules/externalAssignment';
import ExternalAnimalRow from './ExternalAnimalRow';
import ExternalColumnsHead from './ExternalColumnsHead';
import { useExternalGridStyles } from './externalGridStyles';

interface ExternalLotTableProps {
	lot: ExternalLot;
	selectedIds: number[];
	onToggle: (id: number) => void;
	onToggleMany: (ids: number[]) => void;
}

/** A purchase batch of a supplier with its animals. */
export function ExternalLotTable({ lot, selectedIds, onToggle, onToggleMany }: ExternalLotTableProps) {
	const { active } = useExternalGridStyles();
	const { batch, caravans } = lot;
	const ids = caravans.map((caravan) => caravan.id);
	const marked = ids.filter((id) => selectedIds.includes(id)).length;

	return (
		<Box sx={{ '& + &': { borderTop: '2px solid', borderColor: 'divider' } }}>
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				alignItems={{ xs: 'flex-start', md: 'center' }}
				justifyContent="space-between"
				spacing={1}
				sx={{
					px: 2.5,
					py: 1.25,
					borderLeft: '4px solid',
					borderLeftColor: marked > 0 ? 'primary.main' : alpha(active, 0.35),
					bgcolor: 'action.hover'
				}}
			>
				<Stack
					direction="row"
					spacing={1.5}
					alignItems="center"
				>
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							width: 26,
							height: 26,
							borderRadius: '6px',
							bgcolor: alpha(active, 0.12),
							color: active,
							flexShrink: 0
						}}
					>
						<FuseSvgIcon size={15}>heroicons-outline:rectangle-stack</FuseSvgIcon>
					</Box>
					<Box>
						<Typography
							variant="body2"
							sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}
						>
							{batch.name}
						</Typography>
						<Typography
							variant="caption"
							sx={{ color: 'text.secondary', fontWeight: 500 }}
						>
							Establecimiento: {batch.farm_name || 'Origen'}
						</Typography>
					</Box>
				</Stack>
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Chip
						size="small"
						variant="outlined"
						label={`${caravans.length} cabezas`}
						sx={{ fontSize: 'min', height: 22, fontWeight: 600, bgcolor: 'background.paper' }}
					/>
					{marked > 0 && (
						<Chip
							size="small"
							color="primary"
							label={`${marked} seleccionadas`}
							sx={{ fontSize: 'min', height: 22, fontWeight: 600 }}
						/>
					)}
				</Stack>
			</Stack>

			<TableContainer>
				<Table
					stickyHeader
					size="small"
					sx={{ borderCollapse: 'collapse' }}
				>
					<TableHead>
						<ExternalColumnsHead
							checked={ids.length > 0 && marked === ids.length}
							indeterminate={marked > 0 && marked < ids.length}
							onToggle={() => onToggleMany(ids)}
						/>
					</TableHead>
					<TableBody>
						{caravans.map((caravan, index) => (
							<ExternalAnimalRow
								key={caravan.id}
								caravan={caravan}
								index={index}
								number={index + 1}
								selected={selectedIds.includes(caravan.id)}
								onToggle={onToggle}
							/>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</Box>
	);
}

export default ExternalLotTable;
