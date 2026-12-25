import { Fragment, useState } from 'react';
import { Checkbox, TableBody } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import PartnerFarmsRow from './PartnerFarmsRow';
import PartnerTableRow, { type PartnerTableHandlers } from './PartnerTableRow';
import { PARTNERS_COLUMNS, PARTNERS_SORT_VALUES, type PartnersSort } from './partnersTableModel';

interface PartnersListingTableProps extends PartnerTableHandlers {
	partners: Partner[];
	totalPartners: number;
	selectedIds: number[];
	onToggle: (id: number) => void;
	onToggleAll: () => void;
}

const COL_SPAN = PARTNERS_COLUMNS.length + 1;

/** Every supplier and customer as a row of one line; its farms open under it. */
export default function PartnersListingTable({
	partners,
	totalPartners,
	selectedIds,
	onToggle,
	onToggleAll,
	...handlers
}: PartnersListingTableProps) {
	const [sort, setSort] = useState<PartnersSort | null>(null);
	const [expandedId, setExpandedId] = useState<number | null>(null);
	const picked = partners.filter((partner) => selectedIds.includes(partner.id)).length;

	return (
		<SheetGrid
			minWidth={1300}
			maxHeight="calc(var(--page-height, 100vh) - 240px)"
			sx={{ '& > table': { tableLayout: 'fixed' } }}
		>
			<SortableHeadRow
				columns={PARTNERS_COLUMNS}
				sort={sort}
				onSort={setSort}
				leading={
					<Checkbox
						size="small"
						checked={picked > 0 && picked === partners.length}
						indeterminate={picked > 0 && picked < partners.length}
						disabled={partners.length === 0}
						onChange={onToggleAll}
						sx={{ p: 0.5 }}
						slotProps={{ input: { 'aria-label': 'Elegir todos' } }}
					/>
				}
			/>
			<TableBody>
				{partners.length === 0 && (
					<SheetGridEmptyRow colSpan={COL_SPAN}>
						Ningún cliente ni proveedor coincide con la búsqueda o los filtros.
					</SheetGridEmptyRow>
				)}
				{sortRows(partners, sort, PARTNERS_SORT_VALUES).map((partner, index) => (
					<Fragment key={partner.id}>
						<PartnerTableRow
							partner={partner}
							index={index}
							selected={selectedIds.includes(partner.id)}
							onToggleSelect={() => onToggle(partner.id)}
							expanded={expandedId === partner.id}
							onToggleFarms={() => setExpandedId(expandedId === partner.id ? null : partner.id)}
							{...handlers}
						/>
						{expandedId === partner.id && (
							<PartnerFarmsRow
								partner={partner}
								colSpan={COL_SPAN}
							/>
						)}
					</Fragment>
				))}
			</TableBody>
			{partners.length > 0 && (
				<ListingFoot
					label={`${partners.length} de ${totalPartners} en la lista`}
					labelSpan={7}
					total={partners.reduce((sum, partner) => sum + (partner.farms?.length ?? 0), 0)}
					totalName="campos"
					restSpan={2}
				/>
			)}
		</SheetGrid>
	);
}
