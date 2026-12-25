import { Alert, Button } from '@mui/material';
import { WarehouseKind } from '@/core/stock/domain/entities/ItemStock';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { settingsSectionPath } from '@/ui/settings/config/settingsNavigation';

interface MissingWarehouseNoticeProps {
	/** What is missing, said plainly ("Todavía no hay termos."). */
	message: string;
	/** Kind preselected in the form that opens in Configuración. */
	kind?: WarehouseKind;
}

/**
 * Warehouses and cryo tanks are created only in Configuración → Almacenes (settings.supplies.write),
 * never from a work screen. Whoever may create one gets a link that opens the form in a new tab (the
 * work in progress stays here and the list refreshes on return); anyone else is told whom to ask.
 */
export default function MissingWarehouseNotice({ message, kind }: MissingWarehouseNoticeProps) {
	const canCreate = useCan()(Permission.SETTINGS_SUPPLIES_WRITE);
	const target = kind === 'CRYO_TANK' ? 'el termo' : 'el almacén';
	const url = `${settingsSectionPath('warehouses')}&new=1${kind ? `&kind=${kind}` : ''}`;

	return (
		<Alert
			severity="info"
			sx={{ fontSize: 'support', py: 0.5 }}
			action={
				canCreate && (
					<Button size="small" href={url} target="_blank" rel="noopener" sx={{ textTransform: 'none', fontWeight: 600 }}>
						Crear en Configuración
					</Button>
				)
			}
		>
			{message} {canCreate ? '' : `Pedile al dueño o al administrador que cree ${target} en Configuración → Almacenes.`}
		</Alert>
	);
}
