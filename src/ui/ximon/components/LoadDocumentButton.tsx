import Button from '@mui/material/Button';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { primaryHeaderActionCellSx } from '@/ui/home/components/headerActionCellSx';
import { useLoadDocument } from '../hooks/useLoadDocument';

/** "Cargar planilla": picks a photo or PDF of a field sheet and opens it in the sheet flow. */
export function LoadDocumentButton() {
	const { openPicker, input } = useLoadDocument();

	return (
		<>
			<Button
				size="small"
				variant="text"
				onClick={openPicker}
				startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-up-tray</FuseSvgIcon>}
				sx={primaryHeaderActionCellSx}
			>
				Cargar planilla
			</Button>
			{input}
		</>
	);
}

export default LoadDocumentButton;
