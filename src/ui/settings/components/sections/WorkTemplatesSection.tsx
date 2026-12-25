import { Button, Stack } from '@mui/material';
import { Link } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import WorkTemplateGalleryView from '@/ui/work-templates/views/WorkTemplateGalleryView';
import SettingsSection from '../SettingsSection';
import { XIMON_SHEET_ROUTE } from '@/ui/ximon/ximonRoutes';

/**
 * WorkTemplatesSection
 * Embeds the Zootechnical Work Templates Library directly within the /settings panel.
 */
export default function WorkTemplatesSection() {
	return (
		<SettingsSection
			id="work-templates"
			actions={
				<Stack direction="row" spacing={1.5}>
					<Button
						variant="contained"
						component={Link}
						to={XIMON_SHEET_ROUTE}
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:camera</FuseSvgIcon>}
						sx={{
							bgcolor: 'primary.main',
							borderRadius: '8px',
							px: 2.5,
							fontWeight: 600,
							textTransform: 'none',
							boxShadow: 'none',
							'&:hover': { bgcolor: 'primary.main', boxShadow: 'none' }
						}}
					>
						Escanear con AI
					</Button>
				</Stack>
			}
		>
			<WorkTemplateGalleryView embedded />
		</SettingsSection>
	);
}
