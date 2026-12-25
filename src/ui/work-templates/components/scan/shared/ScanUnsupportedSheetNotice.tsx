import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router';
import { whereToLoadSheet } from '../../../utils/scanSaveSupport';

type Props = {
	templateCode: string;
};

/**
 * Shown when the sheet read cannot be saved from the scan (it has no save flow here yet): the
 * reading stays visible for reference, and the notice points to where the sheet is loaded instead.
 */
export function ScanUnsupportedSheetNotice({ templateCode }: Props) {
	const navigate = useNavigate();
	const elsewhere = whereToLoadSheet(templateCode);

	return (
		<Alert
			severity="info"
			sx={{ mb: 3, borderRadius: '6px', fontSize: 'support', py: 0.5, alignItems: 'center' }}
			action={
				elsewhere ? (
					<Button
						size="small"
						onClick={() => navigate(elsewhere.path)}
						sx={{ textTransform: 'none', fontWeight: 600 }}
					>
						{elsewhere.label}
					</Button>
				) : undefined
			}
		>
			La planilla {templateCode} todavía no se guarda desde acá: lo leído queda sólo como consulta.
		</Alert>
	);
}
