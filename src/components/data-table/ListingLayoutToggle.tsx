import LayoutToggle from './LayoutToggle';
import { useListingLayout } from './useListingLayout';

interface ListingLayoutToggleProps {
	/** How the screen calls its other view: «Tarjetas», «Lista». */
	listLabel: string;
}

/** «Tabla | Tarjetas» in the header of a listing, in the same place in both views. */
export default function ListingLayoutToggle({ listLabel }: ListingLayoutToggleProps) {
	const [layout, setLayout] = useListingLayout();

	return (
		<LayoutToggle
			value={layout}
			onChange={setLayout}
			ariaLabel={`Ver como tabla o como ${listLabel.toLowerCase()}`}
			options={[
				{ value: 'table', label: 'Tabla', icon: 'heroicons-outline:table-cells' },
				{ value: 'list', label: listLabel, icon: 'heroicons-outline:queue-list' }
			]}
		/>
	);
}
