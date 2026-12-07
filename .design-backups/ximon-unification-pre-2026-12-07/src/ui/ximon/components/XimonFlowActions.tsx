import Button from '@mui/material/Button';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import LoadDocumentButton from './LoadDocumentButton';

interface XimonFlowActionsProps {
	onOpenPrintables: () => void;
}

/** Actions every XIMON flow bar carries: load a field sheet and print blank ones. */
export function XimonFlowActions({ onOpenPrintables }: XimonFlowActionsProps) {
	return (
		<>
			<LoadDocumentButton />
			<Button
				size="small"
				variant="text"
				color="inherit"
				onClick={onOpenPrintables}
				startIcon={<FuseSvgIcon size={15}>heroicons-outline:printer</FuseSvgIcon>}
				sx={{
					textTransform: 'none',
					fontWeight: 600,
					fontSize: '0.8rem',
					borderRadius: '6px',
					px: 1.25,
					color: 'text.primary'
				}}
			>
				Planillas para imprimir
			</Button>
		</>
	);
}

export default XimonFlowActions;
