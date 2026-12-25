import { useMemo, useState } from 'react';
import { Alert, Button, Skeleton } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { Permission } from '@/core/access/permissions';
import type { Forage } from '@/core/forages/domain/entities/Forage';
import { filterForages } from '@/core/forages/domain/rules/forageRules';
import { useCan } from '@/features/access/useCan';
import { useForages, useSetForageActive } from '@/features/forages/hooks/useForages';
import ForageFormDialog from '@/ui/forages/components/settings/ForageFormDialog';
import ForagesGrid from '@/ui/forages/components/settings/ForagesGrid';
import ForagesToolbar, { type LifeCycleFilter } from '@/ui/forages/components/settings/ForagesToolbar';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import SettingsSection from '../SettingsSection';

/** The forages a paddock can have (Configuración → Hacienda). Never deleted, only switched off. */
export default function ForagesSection() {
	const { enqueueSnackbar } = useSnackbar();
	const { data: forages = [], isLoading, isError } = useForages();
	const canWrite = useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const { mutateAsync: setActive } = useSetForageActive();
	/** undefined = closed, null = a new one. */
	const [editing, setEditing] = useState<Forage | null | undefined>(undefined);
	const [search, setSearch] = useState('');
	const [lifeCycle, setLifeCycle] = useState<LifeCycleFilter>('ALL');
	const visible = useMemo(
		() => filterForages(forages, search, lifeCycle === 'ALL' ? null : lifeCycle),
		[forages, search, lifeCycle]
	);

	const toggle = async (forage: Forage) => {
		try {
			await setActive({ id: forage.id, active: !forage.isActive });
			enqueueSnackbar(`${forage.name} ${forage.isActive ? 'desactivado' : 'activado'}.`, { variant: 'success' });
		} catch (error) {
			const { fields, domain } = readApiErrors(error);
			enqueueSnackbar(domain ?? Object.values(fields)[0], { variant: 'error' });
		}
	};

	const grid = () => {
		if (isLoading) {
			return (
				<Skeleton
					variant="rounded"
					height={420}
				/>
			);
		}

		if (isError) return <Alert severity="error">No se pudieron cargar los forrajes.</Alert>;

		return (
			<ForagesGrid
				forages={visible}
				onEdit={setEditing}
				onToggle={toggle}
				readOnly={!canWrite}
			/>
		);
	};

	return (
		<SettingsSection
			id="forages"
			actions={
				canWrite && (
					<Button
						variant="contained"
						onClick={() => setEditing(null)}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
						sx={{
							bgcolor: 'primary.main',
							borderRadius: '6px',
							px: 3,
							fontWeight: 600,
							textTransform: 'none',
							boxShadow: 'none',
							'&:hover': { bgcolor: 'primary.dark' }
						}}
					>
						Nuevo forraje
					</Button>
				)
			}
		>
			<Alert
				severity="info"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				Al cargar el uso de un potrero se eligen los activos. Desactivar uno no lo quita de los potreros que ya
				lo tienen.
			</Alert>
			<ForagesToolbar
				search={search}
				onSearch={setSearch}
				lifeCycle={lifeCycle}
				onLifeCycle={setLifeCycle}
			/>
			{grid()}
			{editing !== undefined && (
				<ForageFormDialog
					forage={editing}
					onClose={() => setEditing(undefined)}
				/>
			)}
		</SettingsSection>
	);
}
