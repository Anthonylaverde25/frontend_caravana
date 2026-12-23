import React, { useState } from 'react';
import { Autocomplete, Box, Divider, MenuItem, TextField, createFilterOptions } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useFarms } from '@/features/partners/hooks/useFarms';
import { useCreateFarm } from '@/features/partners/hooks/useCreateFarm';
import CreatePartnerDialog from '@/ui/partners/components/CreatePartnerDialog';
import AddFarmDialog from '@/ui/partners/components/AddFarmDialog';
import { formatCuit } from '@/core/shared/domain/cuit';
import { LIVESTOCK_SELLERS } from '@/core/partners/domain/entities/PartnerRole';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

interface SupplierOption {
  id: number;
  name: string;
  cuit?: string | null;
}

/** The last option of the providers' list: not a provider, it opens the one that creates it. */
const NEW_PROVIDER: SupplierOption = { id: -1, name: '+ Nuevo proveedor…' };
const NEW_FARM = '__new';
const filter = createFilterOptions<SupplierOption>();

/**
 * "Compra", the purchase as the order's detail shows it: who sells, from which of its
 * establishments (with its RENSPA), when, and who follows it. The auction number is no longer
 * asked: an older order keeps the one it has. A provider
 * or an establishment missing is created from the last option of its own list, as in the rest of
 * the app, and comes back selected.
 */
export const ExternalOriginSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { watch, setValue, register, formState } = form;
  const { errors } = formState;
  const providerId = watch('provider_id') as number | undefined;
  const farmId = watch('farm_id') as number | undefined;
  const { data: suppliers = [], isLoading: isLoadingSuppliers } = usePartners(LIVESTOCK_SELLERS);
  const { data: farms = [], isLoading: isLoadingFarms } = useFarms(providerId);
  const createFarm = useCreateFarm();
  const [isSupplierOpen, setIsSupplierOpen] = useState(false);
  const [isFarmOpen, setIsFarmOpen] = useState(false);

  const options: SupplierOption[] = suppliers.filter((s) => s.is_active).map((s) => ({ id: s.id as number, name: s.name, cuit: s.cuit }));
  const provider = options.find((s) => s.id === providerId) ?? null;
  const providerFarms = farms.filter((f) => f.provider_id === providerId);
  const farm = providerFarms.find((f) => f.id === farmId);

  const chooseProvider = (id: number | undefined) => {
    setValue('provider_id', id, { shouldValidate: Boolean(id) });
    setValue('farm_id', undefined);
  };

  return (
    <ExternalFormSection id="origin" title="Compra">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2, mt: '0 !important' }}>
        <Autocomplete
          sx={{ gridColumn: { md: 'span 2' } }}
          options={options}
          loading={isLoadingSuppliers}
          value={provider}
          filterOptions={(list, state) => [...filter(list, state), NEW_PROVIDER]}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          onChange={(_, option) => {
            if (option?.id === NEW_PROVIDER.id) {
              setIsSupplierOpen(true);
              return;
            }

            chooseProvider(option?.id);
          }}
          // app-base.css puts every MUI modal at z-index 9999, above the Autocomplete popper
          // (1300): without this the list opens behind the dialog and looks empty.
          slotProps={{ popper: { sx: { zIndex: 10000 } } }}
          renderOption={({ key, ...props }, option) =>
            option.id === NEW_PROVIDER.id ? (
              <Box component="li" key={key} {...props} sx={{ borderTop: 1, borderColor: 'divider', color: 'primary.main', fontWeight: 700 }}>
                {option.name}
              </Box>
            ) : (
              <Box component="li" key={key} {...props} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{option.name}</span>
                {option.cuit && (
                  <Box component="span" sx={{ ml: 'auto', pl: 2, fontSize: '0.75rem', color: 'text.secondary' }}>
                    {formatCuit(option.cuit)}
                  </Box>
                )}
              </Box>
            )
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label="Proveedor / vendedor"
              variant="filled"
              required
              error={!!errors.provider_id}
              helperText={errors.provider_id?.message}
              // The Autocomplete pads its filled input more than the theme does: evened out so
              // it is as tall as the other fields.
              sx={{
                ...filledSx,
                '& .MuiFilledInput-root': { ...filledSx['& .MuiFilledInput-root'], pt: 0, pb: 0 },
                '& .MuiFilledInput-root .MuiAutocomplete-input': { py: '4px' }
              }}
            />
          )}
        />

        <TextField
          select
          label="Establecimiento"
          variant="filled"
          required
          disabled={!providerId}
          value={farmId ?? ''}
          onChange={(e) => {
            if (e.target.value === NEW_FARM) {
              setIsFarmOpen(true);
              return;
            }

            setValue('farm_id', Number(e.target.value), { shouldValidate: true });
          }}
          error={!!errors.farm_id}
          helperText={
            errors.farm_id?.message ??
            (farm
              ? `RENSPA ${farm.renspa || 'sin declarar'}`
              : providerId
                ? isLoadingFarms
                  ? 'Cargando establecimientos…'
                  : undefined
                : 'Elegí primero el proveedor')
          }
          sx={{ ...filledSx, gridColumn: { md: 'span 2' } }}
        >
          {providerFarms.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
          {providerFarms.length > 0 && <Divider />}
          <MenuItem value={NEW_FARM} sx={{ fontWeight: 700, color: 'primary.main' }}>
            + Nuevo establecimiento…
          </MenuItem>
        </TextField>

        <TextField
          {...register('purchase_date')}
          label="Fecha de compra"
          type="date"
          variant="filled"
          required
          InputLabelProps={{ shrink: true }}
          inputProps={{ max: new Date().toISOString().slice(0, 10) }}
          error={!!errors.purchase_date}
          helperText={errors.purchase_date?.message}
          sx={filledSx}
        />
        <EmployeeAssigneeSelect
          value={(watch('employee_id') as number | null | undefined) ?? null}
          onChange={(employeeId) => {
            setValue('employee_id', employeeId, { shouldDirty: true, shouldValidate: true });
            if (employeeId !== null) {
              setValue('responsable', '', { shouldDirty: true });
            }
          }}
          error={!!errors.employee_id}
          helperText={errors.employee_id?.message}
          sx={{ ...filledSx, gridColumn: { md: 'span 3' } }}
        />
      </Box>

      <CreatePartnerDialog
        open={isSupplierOpen}
        onClose={() => setIsSupplierOpen(false)}
        onSuccess={(created) => {
          if (created?.id) chooseProvider(created.id);
        }}
      />
      <AddFarmDialog
        open={isFarmOpen}
        onClose={() => setIsFarmOpen(false)}
        onAdd={(values) =>
          createFarm.mutate({ ...values, provider_id: providerId } as never, {
            onSuccess: (created: { id?: number } | undefined) => {
              enqueueSnackbar('Establecimiento creado', { variant: 'success' });
              // The hook refreshes the global list only; the select reads the provider's farms.
              queryClient.invalidateQueries({ queryKey: ['farms'] });

              if (created?.id) setValue('farm_id', created.id, { shouldValidate: true });
            },
            onError: (error: unknown) =>
              enqueueSnackbar(
                (error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'No se pudo crear el establecimiento',
                { variant: 'error' }
              )
          })
        }
      />
    </ExternalFormSection>
  );
};

export default ExternalOriginSection;
