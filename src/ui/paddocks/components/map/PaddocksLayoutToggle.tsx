import LayoutToggle, { type LayoutOption } from '@/components/data-table/LayoutToggle';

/** The table is the default; the cards beside a detail panel stay while the team compares both designs. */
export type PaddocksLayout = 'table' | 'cards' | 'map';

const OPTIONS: LayoutOption<PaddocksLayout>[] = [
	{ value: 'table', label: 'Tabla', icon: 'heroicons-outline:table-cells' },
	{ value: 'cards', label: 'Tarjetas', icon: 'heroicons-outline:queue-list' },
	{ value: 'map', label: 'Mapa', icon: 'heroicons-outline:map' }
];

interface PaddocksLayoutToggleProps {
	value: PaddocksLayout;
	onChange: (layout: PaddocksLayout) => void;
}

/** «Tabla | Tarjetas | Mapa» switch of the Paddocks screen. */
export default function PaddocksLayoutToggle(props: PaddocksLayoutToggleProps) {
	return (
		<LayoutToggle
			{...props}
			options={OPTIONS}
			ariaLabel="Ver potreros como tabla, tarjetas o mapa"
		/>
	);
}
