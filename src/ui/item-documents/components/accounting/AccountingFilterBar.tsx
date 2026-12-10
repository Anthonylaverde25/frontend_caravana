import { MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Warehouse } from '@/core/stock/domain/entities/ItemStock';

interface AccountingFilterBarProps {
	from: string;
	to: string;
	warehouseId: number | 'COMPANY';
	warehouses: Warehouse[];
	onRangeChange: (from: string, to: string) => void;
	onWarehouseChange: (warehouseId: number | 'COMPANY') => void;
}

const TOGGLE_SX = {
	flexWrap: 'wrap',
	'& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.5 }
} as const;

function pad(n: number): string {
	return String(n).padStart(2, '0');
}

function isoDate(d: Date): string {
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getPresetRange(preset: 'THIS_MONTH' | 'LAST_MONTH' | 'LAST_90'): { from: string; to: string } {
	const now = new Date();
	if (preset === 'THIS_MONTH') {
		return { from: isoDate(new Date(now.getFullYear(), now.getMonth(), 1)), to: isoDate(now) };
	}
	if (preset === 'LAST_MONTH') {
		return {
			from: isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
			to: isoDate(new Date(now.getFullYear(), now.getMonth(), 0))
		};
	}
	const start = new Date(now);
	start.setDate(start.getDate() - 90);
	return { from: isoDate(start), to: isoDate(now) };
}

/** Compact single-row filter bar: period shortcuts, date range and warehouse scope. */
export default function AccountingFilterBar({
	from,
	to,
	warehouseId,
	warehouses,
	onRangeChange,
	onWarehouseChange
}: AccountingFilterBarProps) {
	const activePreset = (() => {
		for (const key of ['THIS_MONTH', 'LAST_MONTH', 'LAST_90'] as const) {
			const r = getPresetRange(key);
			if (r.from === from && r.to === to) return key;
		}
		return null;
	})();

	return (
		<Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={activePreset}
				onChange={(_, v: 'THIS_MONTH' | 'LAST_MONTH' | 'LAST_90' | null) => {
					if (v) {
						const r = getPresetRange(v);
						onRangeChange(r.from, r.to);
					}
				}}
				sx={TOGGLE_SX}
			>
				<ToggleButton value="THIS_MONTH">Mes actual</ToggleButton>
				<ToggleButton value="LAST_MONTH">Mes anterior</ToggleButton>
				<ToggleButton value="LAST_90">Últimos 90 días</ToggleButton>
			</ToggleButtonGroup>

			<TextField
				size="small"
				type="date"
				label="Desde"
				value={from}
				InputLabelProps={{ shrink: true }}
				onChange={(e) => onRangeChange(e.target.value, to)}
				sx={{ width: 152 }}
			/>
			<TextField
				size="small"
				type="date"
				label="Hasta"
				value={to}
				InputLabelProps={{ shrink: true }}
				onChange={(e) => onRangeChange(from, e.target.value)}
				sx={{ width: 152 }}
			/>

			<TextField
				select
				size="small"
				label="Alcance"
				value={warehouseId}
				onChange={(e) => {
					const raw = e.target.value;
					onWarehouseChange(raw === 'COMPANY' ? 'COMPANY' : Number(raw));
				}}
				sx={{ minWidth: 230 }}
			>
				<MenuItem value="COMPANY">Consolidado empresa</MenuItem>
				{warehouses.map((w) => (
					<MenuItem key={w.id} value={w.id}>
						{w.code} · {w.name}
					</MenuItem>
				))}
			</TextField>
		</Stack>
	);
}
