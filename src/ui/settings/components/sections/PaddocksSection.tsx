import { useState } from 'react';
import { Alert, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { usePaddocks, useSetPaddockActive } from '@/features/paddocks/hooks/usePaddocks';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import PaddocksGrid from '@/ui/paddocks/components/settings/PaddocksGrid';
import PaddockFormDialog from '@/ui/paddocks/components/settings/PaddockFormDialog';
import { useAdoptMeasuredAction } from '@/ui/paddocks/components/shared/useAdoptMeasuredAction';
import SettingsSection from '../SettingsSection';

/** The company's paddocks and pens (Configuración → Hacienda). Never deleted, only archived. */
export default function PaddocksSection() {
	const { enqueueSnackbar } = useSnackbar();
	const { data: paddocks = [], isLoading } = usePaddocks();
	const canWrite = useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const { mutateAsync: setActive } = useSetPaddockActive();
	const [editing, setEditing] = useState<Paddock | null | undefined>(undefined);
	const { adopt } = useAdoptMeasuredAction();

	const toggle = async (p: Paddock, active: boolean) => {
		try {
			await setActive({ id: p.id, active });
			enqueueSnackbar(active ? `${p.name} reactivado.` : `${p.name} archivado.`, { variant: 'success' });
		} catch (error) {
			const { fields, domain } = readApiErrors(error);
			enqueueSnackbar(domain ?? Object.values(fields)[0], { variant: 'error' });
		}
	};

	return (
		<SettingsSection
			id="paddocks"
			actions={
				canWrite && (
					<Button
						variant="contained"
						onClick={() => setEditing(null)}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
						sx={{ bgcolor: 'primary.main', borderRadius: '6px', px: 3, fontWeight: 600, textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
					>
						Nuevo potrero
					</Button>
				)
			}
		>
			<Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
				Dónde están los lotes se registra desde Hacienda («Cambiar de potrero»). Un potrero con lotes adentro no se archiva.
			</Alert>
			{!isLoading && (
				<PaddocksGrid
					readOnly={!canWrite}
					paddocks={paddocks}
					onEdit={setEditing}
					onArchive={(p) => toggle(p, false)}
					onReactivate={(p) => toggle(p, true)}
					onAdoptMeasured={adopt}
				/>
			)}
			<PaddockFormDialog open={editing !== undefined} paddock={editing ?? undefined} onClose={() => setEditing(undefined)} />
		</SettingsSection>
	);
}
