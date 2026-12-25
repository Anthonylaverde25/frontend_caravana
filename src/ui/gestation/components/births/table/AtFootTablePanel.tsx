import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Button, Checkbox, Stack, TableBody } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SlimKpiStrip from '@/components/data-table/SlimKpiStrip';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningOrderSummary } from '@/features/weaning-orders/types';
import { sheetUrl } from '@/ui/weaning-orders/components/weaningOrderFormat';
import type { BirthsFilterBarProps } from '../BirthsFilterBar';
import type { AtFootBatchGroup } from '../birthsTypes';
import AtFootTableBand from './AtFootTableBand';
import { atFootTableGroups, type AtFootTableGroup } from './atFootTableGroups';
import AtFootTableRow from './AtFootTableRow';
import AtFootTableToolbar from './AtFootTableToolbar';
import {
	AT_FOOT_COLUMNS,
	AT_FOOT_SORT_VALUES,
	atFootKpis,
	batchNameOf,
	blockedReason,
	type AtFootGrouping,
	type AtFootSort
} from './atFootTableModel';

interface AtFootTablePanelProps {
	/** The calves of the batch filtered, before the other filters: what the figures count. */
	atFoot: BirthHistoryRecord[];
	groups: AtFootBatchGroup[];
	orders: WeaningOrderSummary[];
	filters: BirthsFilterBarProps;
	/** What can be done with the calves picked. */
	selectionBar: ReactNode;
	selected: Set<number>;
	onToggle: (calfId: number) => void;
	onSetMany: (calfIds: number[], on: boolean) => void;
	onOpenOrder: (orderId: number) => void;
	onExecute: (orderId: number) => void;
	onTagCalves: (batch: { id: number; name: string }) => void;
}

const COL_SPAN = AT_FOOT_COLUMNS.length + 1;
const idsOf = (records: BirthHistoryRecord[]) => records.filter((r) => !blockedReason(r)).map((r) => r.calf_id);

/** Crías al pie as a table: every nursing calf in one line, sorted by any fact, grouped by batch or by order. */
export default function AtFootTablePanel({
	atFoot,
	groups,
	orders,
	filters,
	selectionBar,
	selected,
	onToggle,
	onSetMany,
	onOpenOrder,
	onExecute,
	onTagCalves
}: AtFootTablePanelProps) {
	const navigate = useNavigate();
	const [sort, setSort] = useState<AtFootSort | null>(null);
	const [grouping, setGrouping] = useState<AtFootGrouping>('none');
	const orderByCode = useMemo(() => new Map(orders.map((order) => [order.code, order])), [orders]);
	const sections = useMemo(() => atFootTableGroups(groups, orderByCode, grouping), [groups, orderByCode, grouping]);
	const shown = sections.flatMap((section) => section.records);
	const shownIds = idsOf(shown);
	const pickedOf = (ids: number[]) => ids.filter((id) => selected.has(id)).length;
	const toggleAll = (ids: number[]) => onSetMany(ids, pickedOf(ids) < ids.length);

	const bandActions = ({ order, untaggedBatch }: AtFootTableGroup) => {
		if (order) {
			return (
				<Stack
					direction="row"
					spacing={0.75}
				>
					<Button
						size="small"
						onClick={() => navigate(sheetUrl(order.id))}
					>
						Planilla
					</Button>
					<Button
						size="small"
						onClick={() => onOpenOrder(order.id)}
					>
						Ver orden
					</Button>
					<Button
						size="small"
						variant="soft"
						onClick={() => onExecute(order.id)}
					>
						Ejecutar orden
					</Button>
				</Stack>
			);
		}

		return untaggedBatch ? (
			<Button
				size="small"
				variant="soft"
				onClick={() => onTagCalves(untaggedBatch)}
			>
				Caravanear crías
			</Button>
		) : undefined;
	};

	return (
		<Stack spacing={1.75}>
			<SlimKpiStrip
				ariaLabel="Resumen"
				items={atFootKpis(atFoot)}
			/>
			<AtFootTableToolbar
				{...filters}
				grouping={grouping}
				onGroupingChange={setGrouping}
			/>
			{selectionBar}
			<SheetGrid
				minWidth={1240}
				maxHeight="calc(var(--page-height, 100vh) - 412px)"
				sx={{ minHeight: { sm: 260 }, '& table': { tableLayout: 'fixed' } }}
			>
				<SortableHeadRow
					columns={AT_FOOT_COLUMNS}
					sort={sort}
					onSort={setSort}
					leading={
						<Checkbox
							size="small"
							checked={shownIds.length > 0 && pickedOf(shownIds) === shownIds.length}
							indeterminate={pickedOf(shownIds) > 0 && pickedOf(shownIds) < shownIds.length}
							disabled={shownIds.length === 0}
							onChange={() => toggleAll(shownIds)}
							sx={{ p: 0.5 }}
							slotProps={{ input: { 'aria-label': 'Elegir todas las crías de la tabla' } }}
						/>
					}
				/>
				<TableBody>
					{shown.length === 0 && (
						<SheetGridEmptyRow colSpan={COL_SPAN}>
							Ninguna cría coincide con la búsqueda o los filtros.
						</SheetGridEmptyRow>
					)}
					{sections.map((section) => {
						const ids = idsOf(section.records);

						return (
							<Fragment key={section.key}>
								{section.title && (
									<AtFootTableBand
										title={section.title}
										detail={section.detail}
										colSpan={COL_SPAN}
										selectable={ids.length}
										picked={pickedOf(ids)}
										onToggleAll={() => toggleAll(ids)}
										actions={bandActions(section)}
									/>
								)}
								{sortRows(section.records, sort, AT_FOOT_SORT_VALUES).map((record, index) => {
									const batchId = record.calf_batch_id ?? record.mother_batch_id;

									return (
										<AtFootTableRow
											key={record.calf_id}
											record={record}
											index={index}
											order={orderByCode.get(record.open_order_code ?? '')}
											selected={selected.has(record.calf_id)}
											onToggle={() => onToggle(record.calf_id)}
											onOpenOrder={onOpenOrder}
											onTag={batchId !== null ? () => onTagCalves({ id: batchId, name: batchNameOf(record) }) : undefined}
										/>
									);
								})}
							</Fragment>
						);
					})}
				</TableBody>
				{shown.length > 0 && (
					<ListingFoot
						label={`${shown.length} de ${atFoot.length} crías`}
						labelSpan={COL_SPAN}
					/>
				)}
			</SheetGrid>
		</Stack>
	);
}
