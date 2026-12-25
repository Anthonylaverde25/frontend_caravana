import { Alert } from '@mui/material';
import { EntityDrawerProvider } from '@/ui/assistant/components/entity-drawer/EntityDrawerContext';
import SettingsSection from '../SettingsSection';
import AiActivityPanel from './ai-activity/AiActivityPanel';

/**
 * "Registros de IA": every record the AI channels (in-app assistant, MCP clients, WhatsApp) created or
 * changed in the active company. A record opens in the same read-only drawers as the assistant's answers.
 */
export default function AiActivitySection() {
	return (
		<SettingsSection id="ai-activity">
			<Alert
				severity="info"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				El canal lo determina el sistema según la conexión usada, no lo declara la IA. Lo que se carga desde las
				pantallas no aparece acá.
			</Alert>
			<EntityDrawerProvider>
				<AiActivityPanel />
			</EntityDrawerProvider>
		</SettingsSection>
	);
}
