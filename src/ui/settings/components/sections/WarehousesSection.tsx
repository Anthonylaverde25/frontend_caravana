import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Button, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { Warehouse } from '@/core/stock/domain/entities/ItemStock';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useSetDefaultWarehouse, useSetWarehouseActive, useWarehouses } from '@/features/stock/hooks/useWarehouses';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import TransferDialog from '@/ui/stock/components/transfer/TransferDialog';
import WarehousesGrid from '@/ui/warehouses/components/WarehousesGrid';
import WarehouseFormDialog from '@/ui/warehouses/components/WarehouseFormDialog';
import DeactivateWarehouseDialog from '@/ui/warehouses/components/DeactivateWarehouseDialog';
import SettingsSection from '../SettingsSection';

const TEXT_BUTTON = { fontWeight: 600, color: 'primary.main', textTransform: 'none' } as const;

/** Where the company keeps its stock (delivery D). `&new=1` opens the form, as the transfer asks. */
export default function WarehousesSection() {
	const { enqueueSnackbar } = useSnackbar();
	const [params, setParams] = useSearchParams();
	const { data: warehouses = [], isLoading } = useWarehouses();
	const canWrite = useCan()(Permission.SETTINGS_SUPPLIES_WRITE);
	const { mutateAsync: makeDefault } = useSetDefaultWarehouse();
	const { mutateAsync: setActive } = useSetWarehouseActive();
	const [editing, setEditing] = useState<Warehouse | null | undefined>(canWrite && params.get('new') ? null : undefined);
	const [deactivating, setDeactivating] = useState<Warehouse | null>(null);
	const [transferFrom, setTransferFrom] = useState<number | null | undefined>(undefined);

	const run = async (action: () => Promise<unknown>, done: string) => {
		try {
			await action();
			enqueueSnackbar(done, { variant: 'success' });
		} catch (error) {
			enqueueSnackbar(readApiErrors(error).domain ?? Object.values(readApiErrors(error).fields)[0], { variant: 'error' });
		}
	};

	const closeForm = () => {
		setEditing(undefined);

		if (params.get('new')) {
			params.delete('new');
			params.delete('kind');
			setParams(params, { replace: true });
		}
	};

	return (
		<SettingsSection
			id="warehouses"
			actions={
				<Stack direction="row" spacing={1.5}>
					<Button variant="text" onClick={() => setTransferFrom(null)} startIcon={<FuseSvgIcon size={20}>heroicons-outline:arrows-right-left</FuseSvgIcon>} sx={TEXT_BUTTON}>
						Transferir
					</Button>
					{canWrite && (
					<Button
						variant="contained"
						onClick={() => setEditing(null)}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
						sx={{ bgcolor: 'primary.main', borderRadius: '6px', px: 3, fontWeight: 600, textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
					>
						Nuevo almacén
					</Button>
					)}
				</Stack>
			}
		>
			<Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
				Las facturas, remitos y tickets entran al almacén predeterminado. El semen se guarda sólo en termos (tipo Termo). Para reubicar mercadería, usá Transferir.
			</Alert>
			{!isLoading && (
				<WarehousesGrid
					readOnly={!canWrite}
					warehouses={warehouses}
					onEdit={setEditing}
					onDeactivate={setDeactivating}
					onTransfer={(w) => setTransferFrom(w.id)}
					onMakeDefault={(w) => run(() => makeDefault(w.id), `${w.code} es ahora el ${w.kind === 'CRYO_TANK' ? 'termo' : 'almacén'} predeterminado.`)}
					onReactivate={(w) => run(() => setActive({ id: w.id, active: true }), `Almacén ${w.code} reactivado.`)}
				/>
			)}
			<WarehouseFormDialog open={editing !== undefined} warehouse={editing ?? undefined} defaultKind={params.get('kind') === 'CRYO_TANK' ? 'CRYO_TANK' : undefined} onClose={closeForm} />
			<DeactivateWarehouseDialog warehouse={deactivating} onClose={() => setDeactivating(null)} />
			{transferFrom !== undefined && <TransferDialog fromWarehouseId={transferFrom} onClose={() => setTransferFrom(undefined)} />}
		</SettingsSection>
	);
}
