import { useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiWeighingTypeRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingTypeRepository';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useWeighingTypes } from '@/features/weighing/hooks/useWeighingTypes';
import SettingsSection from '../SettingsSection';
import WeighingTypesGrid from './weighing/WeighingTypesGrid';
import WeighingTypesToolbar, { WeighingTypesFilter } from './weighing/WeighingTypesToolbar';

const repository = new ApiWeighingTypeRepository();

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** The weighing purposes, active and inactive: filtered by status or searched, each one switched on or off in place. */
export default function WeighingTypesSection() {
  const queryClient = useQueryClient();
  const { data: weighingTypes = [], isLoading, isError } = useWeighingTypes(false);
  const [filter, setFilter] = useState<WeighingTypesFilter>('all');
  const [query, setQuery] = useState('');
  const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);

  const { mutate: toggleActive, isPending } = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => repository.setActive(id, isActive),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['weighing-types'] });
      toast.success(`Tipo de pesaje "${updated.name}" actualizado`);
    },
    onError: () => toast.error('No se pudo actualizar el tipo de pesaje'),
  });

  const counts = useMemo(() => {
    const enabled = weighingTypes.filter((t) => t.is_active).length;

    return { all: weighingTypes.length, enabled, disabled: weighingTypes.length - enabled };
  }, [weighingTypes]);

  const visible = useMemo(() => {
    const needle = normalize(query.trim());

    return weighingTypes.filter((type) => {
      if (filter === 'enabled' && !type.is_active) return false;
      if (filter === 'disabled' && type.is_active) return false;

      return !needle || normalize(`${type.name} ${type.code}`).includes(needle);
    });
  }, [weighingTypes, filter, query]);

  return (
    <SettingsSection id="weighing-types">
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : isError ? (
        <Alert severity="error" sx={{ fontSize: 'support', py: 0.5 }}>
          No se pudieron cargar los tipos de pesaje.
        </Alert>
      ) : (
        <>
          <WeighingTypesToolbar filter={filter} onFilterChange={setFilter} query={query} onQueryChange={setQuery} counts={counts} />
          <WeighingTypesGrid readOnly={readOnly} types={visible} isPending={isPending} onToggle={(type, isActive) => toggleActive({ id: type.id, isActive })} />
          <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
            Los tipos de pesaje son del sistema: se habilitan o deshabilitan, no se borran. Uno deshabilitado deja de ofrecerse al pesar.
          </Typography>
        </>
      )}
    </SettingsSection>
  );
}
