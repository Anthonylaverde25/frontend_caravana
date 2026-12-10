import { MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import {
	ITEM_DOCUMENT_TYPES,
	ItemDocumentFilterType,
	StockDirection
} from '@/core/stock/domain/entities/ItemDocument';
import { Warehouse } from '@/core/stock/domain/entities/ItemStock';

export type DirectionFilter = StockDirection | 'ALL';
export type TypeFilter = ItemDocumentFilterType | 'ALL';
export type WarehouseFilter = number | 'ALL';

interface ItemDocumentsFilterBarProps {
	direction: DirectionFilter;
	warehouseId: WarehouseFilter;
	type: TypeFilter;
	from: string;
	to: string;
	warehouses: Warehouse[];
	onDirectionChange: (direction: DirectionFilter) => void;
	onWarehouseChange: (warehouseId: WarehouseFilter) => void;
	onTypeChange: (type: TypeFilter) => void;
	onDateChange: (field: 'from' | 'to', value: string) => void;
}

const TOGGLE_GROUP_SX = {
	flexWrap: 'wrap',
	'& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.5 }
} as const;

const DIRECTION_OPTIONS: { value: DirectionFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 1, label: 'Entradas' },
	{ value: -1, label: 'Salidas' },
	{ value: 0, label: 'Solo valor' }
];

/** Filter controls for `/item-documents`: direction, warehouse, date range and operation type. */
export default function ItemDocumentsFilterBar({
	direction,
	warehouseId,
	type,
	from,
	to,
	warehouses,
	onDirectionChange,
	onWarehouseChange,
	onTypeChange,
	onDateChange
}: ItemDocumentsFilterBarProps) {
	return (
		<Stack spacing={1.5}>
			<Stack
				direction="row"
				spacing={1.5}
				alignItems="center"
				flexWrap="wrap"
				useFlexGap
			>
				<ToggleButtonGroup
					size="small"
					exclusive
					value={direction}
					onChange={(_, value: DirectionFilter | null) => {
						if (value !== null) onDirectionChange(value);
					}}
					sx={TOGGLE_GROUP_SX}
				>
					{DIRECTION_OPTIONS.map((opt) => (
						<ToggleButton
							key={String(opt.value)}
							value={opt.value}
						>
							{opt.label}
						</ToggleButton>
					))}
				</ToggleButtonGroup>

				{warehouses.length > 0 && (
					<TextField
						select
						size="small"
						label="Depósito"
						value={warehouseId}
						onChange={(e) => {
							const raw = e.target.value;
							onWarehouseChange(raw === 'ALL' ? 'ALL' : Number(raw));
						}}
						sx={{ minWidth: 210 }}
					>
						<MenuItem value="ALL">Todos los depósitos</MenuItem>
						{warehouses.map((w) => (
							<MenuItem
								key={w.id}
								value={w.id}
							>
								{w.code} · {w.name}
							</MenuItem>
						))}
					</TextField>
				)}

				<TextField
					size="small"
					type="date"
					label="Desde"
					value={from}
					InputLabelProps={{ shrink: true }}
					onChange={(e) => onDateChange('from', e.target.value)}
					sx={{ width: 156 }}
				/>
				<TextField
					size="small"
					type="date"
					label="Hasta"
					value={to}
					InputLabelProps={{ shrink: true }}
					onChange={(e) => onDateChange('to', e.target.value)}
					sx={{ width: 156 }}
				/>
			</Stack>

			<ToggleButtonGroup
				size="small"
				exclusive
				value={type}
				onChange={(_, value: TypeFilter | null) => {
					if (value !== null) onTypeChange(value);
				}}
				sx={TOGGLE_GROUP_SX}
			>
				<ToggleButton value="ALL">Todos los tipos</ToggleButton>
				{ITEM_DOCUMENT_TYPES.map((t) => (
					<ToggleButton
						key={t.value}
						value={t.value}
					>
						{t.filterLabel}
					</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Stack>
	);
}
